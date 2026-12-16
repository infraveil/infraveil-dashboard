# Infraveil Dashboard

**Follow a production problem from the request to the release, on servers you control.**

Infraveil brings application deployments, gateway traffic, runtime health, logs and incident response into one workspace. Pick a server or workload to narrow the investigation. Use the same workspace to review a change, see what the runtime reported and check whether the affected endpoint recovered.

[Open the dashboard](https://portal.infraveil.com/dashboard) · [Connect a Linux server](https://infraveil.com/documentation) · [See all features](https://infraveil.com/features) · [Read the runtime source](https://github.com/infraveil/infraveil-runtime)

## Trace a failed release

An API starts returning 503s after a deployment. Here is one way to read the code behind the investigation.

1. **Find the affected workload.** Start with the [fleet overview](html_templates/console/views/overview.html), check [open incidents](html_templates/console/views/incidents.html) and use [fleet selection](static/console/features/fleet/selection.js) to focus on the right server.
2. **Follow the request.** Review the [gateway route](html_templates/console/views/gateway-routes.html) and [traffic policy](static/console/features/gateway-protection.js). Compare the time of the failure with [application output](html_templates/console/views/app-logs.html) and the [process supervisor](html_templates/console/views/process-supervisor.html).
3. **Review what changed.** Inspect [deployment history](html_templates/console/views/deployments.html), [pipeline logs](html_templates/console/views/pipeline-logs.html) and the [release approval flow](html_templates/console/controllers/release-approval-setup.js.j2) before choosing a recovery action.
4. **Check the outcome.** Compare [runtime evidence](html_templates/console/views/runtime-evidence.html) with the affected request. If you configured an [external HTTPS check](html_templates/console/views/reliability.html), look for a fresh result from outside the server.

## Explore the workspace

| What you want to do | Where to start |
| --- | --- |
| Connect a server and place an application | [Server setup](static/console/features/runtime-setup.js), [onboarding](html_templates/console/controllers/deployment-onboarding.js.j2) and the [fleet map](static/console/ui/fleet-canvas.js) |
| Connect an AI assistant through MCP | [MCP Control](html_templates/console/views/remediation.html) starts with read access. Review the permissions for control requests and the [passkey approval flow](html_templates/identity/approved-fetch.js.j2). |
| Inspect a Protected VM | [Protected Workloads](html_templates/console/views/protected-workloads.html) shows host-reported guests, network permissions and containment state. The [controller](html_templates/console/controllers/protected-workloads.js.j2) handles quarantine, freeze and requests for host-reviewed restoration. |
| Work across teams | [Workspace selection](static/console/features/teams/workspaces.js), [team members and roles](html_templates/console/views/teams.html) and [personal passkeys](html_templates/identity/passkey-management.js.j2) |
| Track reliability | [Endpoint checks and error budgets](html_templates/console/controllers/reliability.js.j2) and [status page settings](html_templates/console/views/status-page.html) |

**Coming with the launcher update** — Normal and Teams will each include four Protected VM slots per workspace at no extra charge. The host owner still provisions and approves guests on a supported KVM server. [Plan details](https://infraveil.com/pricing) describe the upcoming allowance. The [deployed source record](SOURCE-RELEASE.json) identifies the release in this repository.

## How the frontend works

Start with [the dashboard entrypoint](html_templates/client_dashboard.html). The hosted application renders Jinja templates, supplies the current workspace configuration and serves versioned assets under `/client/dashboard-assets/`. To use the live interface, open the hosted dashboard. A local checkout contains the frontend source only.

| Source | Responsibility |
| --- | --- |
| [Views](html_templates/console/views) and [controllers](html_templates/console/controllers) | Feature templates, navigation, requests, polling and user actions |
| [Styles](html_templates/console/styles), [shared UI](static/console/ui) and [feature modules](static/console/features) | Layout, live updates, forms, the fleet canvas and feature-specific behavior |
| [Bundle order](asset-bundles.json) | Exact template order for the styles and scripts. The main controller runs as a classic script with a shared lexical scope. Later scripts retain their original loading positions. |
| [Dashboard CSS](static/dashboard-modern.css) and [JavaScript](static/dashboard-modern.js) | Shared presentation and interactions |

The [runtime repository](https://github.com/infraveil/infraveil-runtime) contains the installer, launcher and workload agent. The hosted API, administrative console and customer data stay private. See [how Infraveil works](https://infraveil.com/transparency).

## Source updates and rights

A server-side job checks for healthy releases about every five minutes. [SOURCE-RELEASE.json](SOURCE-RELEASE.json) records the exported release and file hashes. [SYNC.md](SYNC.md) explains how updates and failed checks are handled. Publishing this repository does not deploy software to a customer's server.

The entrypoint references Tailwind CSS, Lucide and QRCode.js through a CDN. Source Sans 3 includes its [SIL Open Font License](static/enterprise/fonts/SourceSans3-LICENSE.md).

See [NOTICE.md](NOTICE.md). The runtime repository's Apache license does not extend to this dashboard. No additional open-source license is supplied for Infraveil-owned frontend code. Existing third-party license terms and notices remain applicable.
