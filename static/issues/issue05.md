---
id: "05"
title: "CVEs and All the Complexity Around"
authors:
  - name: "Vašek Lorenc"
    handle: "valorcz"
created: "2026-02-25"
category: "Vulnerability Research"
labels:
  - "cve"
  - "vulnerabilities"
  - "appsec"
  - "threat-modeling"
summary: "Exploring the CVE ecosystem, configuration pitfalls, taxonomy, and scoring nuances."
---

# CVEs and All the Complexity Around

## Brief Summary

### Note

CVE stands for “Common Vulnerability and Exposure”. CVEs are publicly shared, documented security flaws. With some notable exceptions like the [Spectre vulnerability](https://vulcan.io/blog/fixing-the-spectre-cpu-vulnerability/), CVEs are defined as weaknesses in widely used applications or products that can be used to breach user privacy or cause them to lose control of a computer or systems of computers. In the case of Spectre, the vulnerabilities were hardware-related.

## Types of CVEs

This is actually a good point -- is there a taxonomy that might be worth presenting? This one was taken from https://vulcan.io/basics/the-ultimate-guide-to-cves

### CVEs based on configuration

Numerous CVEs affect an application or system only when using an uncommon configuration. If the majority of users use a common configuration, those who use a lesser-known setting could be targeted when that option hasn’t undergone more robust testing.

### CVEs from compromised access

Servers and networks offer different forms of access to systems, and cyber attackers are constantly seeking ways to gain entry to systems that aren’t fully protected. Using multi-factor authentication helps protect computers from these kinds of CVEs; even if one vulnerability is exploited, more credentials are required to compromise the system.

### CVEs that compromise perimeter controls

...

## Ideas for the Talk

- is CVE number just enough?
	- CVSS score
	- Additional criticality indicators (VPR, EPSS, ...)
	- Attack vectors
	- Affected products (CPE)
	- Common Weakness Enumeration Specification (CWE)
		- https://nvd.nist.gov/vuln/categories
	- https://vulcan.io/basics/the-ultimate-guide-to-cves
	- Components of a CVE
		- `CVE-YEAR-ID`
	- Published CVE records
		- https://www.cve.org/About/Metrics
- CVE Lifecycle
	- ...
- CVEs metadata changing over time
	- "When" do we know all the necessary details?
	- How long is a CVE record updated? (for years)
- Are CVEs all that needs to be monitored?
	- Think of security advisories (Cisco, Juniper, Github, ...)
	- They can be all connected
```bash
curl https://vulnerability.circl.lu/recent/all.atom\?vulnerability=cve-2024-6387 | grep link

 <link href="https://vulnerability.circl.lu" rel="alternate"/>
    <link href="https://vulnerability.circl.lu/vuln/circl-sa-2024-0001"/>
    <link href="https://vulnerability.circl.lu/vuln/wid-sec-w-2024-1486"/>
    <link href="https://vulnerability.circl.lu/vuln/cisco-sa-openssh-rce-2024"/>
    <link href="https://vulnerability.circl.lu/vuln/ghsa-2x8c-95vh-gfv4"/>
    <link href="https://vulnerability.circl.lu/vuln/rhsa-2024_4312"/>
```
- Not all CVEs are vulnerabilities
	- Who can create a CVE?
	- Official [CVE process](https://www.cve.org/About/Process)
	- How reliable it is?
		- `DISPUTED` status
- Detection of a vulnerability
	- ... and whether it was fixed
	- sometimes, detection is based on a network identifiers, which isn't enough (e.g. OpenSSH regresshion vulnerability)
	- sometimes, vulnerability scanners aren't reading the CVE information well (lead to inaccurate reporting)
		- CPEs in signatures aren't properly defined, or the affected versions aren't well understood, ...
- Why are all the recent CVEs high or critical?
	- NVD being short of staff
- Does it apply to our environment?
	- How are organizations aware of their own assets, tooling, products, libraries...
	- [Software Bill of Materials (SBOM)](https://www.synopsys.com/blogs/software-security/software-bill-of-materials-bom.html)
## Resources

Some resources I used for creating this presentation/talk/material.

- CVE overview/basics
	- https://www.cve.org/About/Process
	- https://vulcan.io/basics/the-ultimate-guide-to-cves
	- https://en.wikipedia.org/wiki/Common_Vulnerabilities_and_Exposures
	- https://www.upguard.com/blog/cve
	- https://www.ondeso.com/en/article/common-vulnerabilities-and-exposures-cve/
	- https://www.imperva.com/learn/application-security/cve-cvss-vulnerability/
- CVE analysis process
	- https://www.dynatrace.com/knowledge-base/vulnerability-assessment/
- Write-ups on CVE issues
	- https://www.threatdown.com/blog/the-mystery-of-the-cves-that-are-not-vulnerabilities/
	- https://samueleresca.net/notes-on-cve-assessment/
	- NVD backlog issues
		- https://www.cybersecuritydive.com/news/nist-national-vulnerability-database/712826/
		- https://www.securityweek.com/cve-and-nvd-a-weak-and-fractured-source-of-vulnerability-truth/
		- https://www.infosecurity-magazine.com/news/nist-cve-stop-questioned/
- Software Bill of Materials
	- https://www.synopsys.com/blogs/software-security/software-bill-of-materials-bom.html
	- https://about.gitlab.com/blog/2022/10/25/the-ultimate-guide-to-sboms/
- Related tools
	- https://www.helpnetsecurity.com/2024/02/19/cve-prioritizer-open-source-vulnerability-patching/
