# Security policy

## Reporting a vulnerability

Please report security vulnerabilities privately by email to **jaferm@aqionlabs.com**.

Do not open a public GitHub issue for a suspected vulnerability, and do not include exploit details in a pull request.

Include as much of the following as you can:

- A short description of the issue and the impact you expect
- The version or commit you tested (`git rev-parse HEAD`)
- Steps to reproduce, or a proof of concept that does not attack a third party
- Whether the research service, the studio, or a local adapter is involved

You should receive an acknowledgement within a few days. If you do not, send the email again. Please give the maintainer time to confirm and fix the issue before you disclose it publicly.

## Scope

Aqion WebRebuild AI runs locally. The research service binds to `127.0.0.1:4174` and fetches website URLs you submit, through a local Firecrawl endpoint or direct HTML. Reports about those paths, project storage under `data/clients/`, and the ZIP export are in scope.

The optional Firecrawl and ScrapeGraphAI processes are separate software. Report vulnerabilities in those projects to their own maintainers.

## Supported versions

| Version | Supported |
| --- | --- |
| 0.1.x (current `main`) | Yes |

There are no older supported releases.
