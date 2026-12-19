/* Shared WebAuthn client. Secrets and authenticator-local PINs never enter JS. */
(function (root) {
  "use strict";
  const decode = value => Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4-value.length%4)%4)), c => c.charCodeAt(0));
  const encode = value => {
    let binary = "";
    for (const byte of new Uint8Array(value)) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
  };
  function serialize(key) {
    if (!key) throw new Error("No passkey was returned.");
    const response = { clientDataJSON: encode(key.response.clientDataJSON) };
    if (key.response.attestationObject) {
      response.attestationObject = encode(key.response.attestationObject);
      response.transports = key.response.getTransports?.() || [];
    } else {
      response.authenticatorData = encode(key.response.authenticatorData);
      response.signature = encode(key.response.signature);
      response.userHandle = key.response.userHandle ? encode(key.response.userHandle) : null;
    }
    return { id: key.id, rawId: encode(key.rawId), type: key.type, response };
  }
  function options(data) {
    const result = { ...data, challenge: decode(data.challenge) };
    delete result.request_id; delete result.approval_id; delete result.descriptor;
    if (data.user) result.user = { ...data.user, id: decode(data.user.id) };
    for (const name of ["allowCredentials", "excludeCredentials"])
      if (data[name]) result[name] = data[name].map(row => ({ ...row, id: decode(row.id) }));
    return result;
  }
  function create(api) {
    let active = false;
    const call = async (path, payload) => {
      const result = await api(path, payload);
      if (!result || result.error) throw new Error(result?.error || "The server could not complete this request.");
      return result;
    };
    async function ceremony(work) {
      if (!root.PublicKeyCredential || !navigator.credentials) throw new Error("Use a browser that supports passkeys.");
      if (active) throw new Error("Finish or cancel the current passkey prompt first.");
      active = true;
      try { return await work(); } finally { active = false; }
    }
    async function assert(data, endpoint, signal) {
      const key = await navigator.credentials.get({ publicKey: options(data), signal });
      return call(endpoint, { request_id: data.request_id, credential: serialize(key) });
    }
    return Object.freeze({
      login(username = "", credentialId = "", signal) {
        return ceremony(async () => {
          const data = await call("/client/auth/webauthn/authenticate-options", { username, credential_id: credentialId });
          const result = await assert(data, "/client/auth/webauthn/authenticate-verify", signal);
          if (signal?.aborted) throw new DOMException("Sign-in was cancelled.", "AbortError");
          if (result.success !== true) throw new Error("Sign-in could not be confirmed. Try signing in again.");
          if (root.location.pathname === "/client/login" && new URLSearchParams(root.location.search).get("continue") === "dogfood") {
            return { ...result, redirect: "/client/dogfood" };
          }
          return result;
        });
      },
      register({ authorizationId = "", name = "Passkey", hints = [], attachment, signal } = {}) {
        return ceremony(async () => {
          const data = await call("/client/auth/webauthn/register-options", { authorization_id: authorizationId, name });
          const publicKey = { ...options(data), hints };
          if (attachment) publicKey.authenticatorSelection = { ...publicKey.authenticatorSelection, authenticatorAttachment: attachment };
          const key = await navigator.credentials.create({ publicKey, signal });
          if (signal?.aborted) throw new DOMException("Passkey registration was cancelled.", "AbortError");
          const result = await call("/client/auth/webauthn/register-verify", { request_id: data.request_id, credential: serialize(key) });
          if (signal?.aborted) throw new DOMException("Passkey registration was cancelled.", "AbortError");
          const identifier = Array.from(new Uint8Array(key.rawId), byte => byte.toString(16).padStart(2, "0")).join("");
          if (result.success !== true || result.verify_passkey !== true || !identifier ||
              result.credential_id !== identifier || typeof result.username !== "string" || !result.username.trim())
            throw new Error("Passkey registration could not be confirmed. Check your account before trying again.");
          return result;
        });
      },
      recoverRegister(recoveryId, name = "Replacement passkey", signal) {
        return ceremony(async () => {
          const data = await call("/client/auth/recovery/register-options", { recovery_id: recoveryId, name });
          const key = await navigator.credentials.create({ publicKey: options(data), signal });
          if (signal?.aborted) throw new DOMException("Recovery registration was cancelled.", "AbortError");
          return call("/client/auth/recovery/register-verify", {
            recovery_id: recoveryId, request_id: data.request_id, credential: serialize(key) });
        });
      },
      recoverPossess(recoveryId, signal) {
        return ceremony(async () => {
          const data = await call("/client/auth/recovery/possession-options", { recovery_id: recoveryId });
          const key = await navigator.credentials.get({ publicKey: options(data), signal });
          return call("/client/auth/recovery/possession-verify", {
            recovery_id: recoveryId, request_id: data.request_id, credential: serialize(key) });
        });
      },
      approve(payload, signal) {
        return ceremony(async () => {
          const data = await call("/client/auth/webauthn/action-challenge", payload);
          const result = await assert(data, "/client/auth/webauthn/action-verify", signal);
          if (!result.authorized || !/^[0-9a-f]{32}$/.test(result.approval_id || "")) throw new Error("No action approval was returned.");
          return result.approval_id;
        });
      },
      async approveRequest(request) {
        const url = new URL(request.url);
        const personal = new Set(['/client/account/security','/client/account/passkey-enrollment',
          '/client/account/recovery/code','/client/account/recovery/email',
          '/client/account/recovery/contact','/client/account/recovery/contact-approve',
          '/client/account/workspaces','/client/account/invitations/accept']);
        if (url.origin !== root.location.origin || !(url.pathname.startsWith("/client/api/") || personal.has(url.pathname)))
          throw new Error("Passkey approval is restricted to this workspace API.");
        // Freeze the Request before hashing. In particular FormData must retain
        // its exact multipart boundary and bytes through the eventual send.
        const bytes = await request.clone().arrayBuffer();
        const digest = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), b => b.toString(16).padStart(2,"0")).join("");
        return this.approve({ request: { method: request.method, target: url.pathname + url.search,
          body_sha256: digest, content_type: request.headers.get("Content-Type") || "", if_match: request.headers.get("If-Match") || "" } }, request.signal);
      },
    });
  }
  root.InfraveilPasskeys = Object.freeze({ create, decode, encode });
})(window);
