## [v5.0.0]

### Added

| Issue | Comment |
| ----- | ------- |
| [#23](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/23) | Added KVDBs management feature with detailed views |
| [#21](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/21) | Added Decoders management feature |
| [#32](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/32) | Added Integrations management feature |
| [#42](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/42) [#480](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/480) [wazuh-indexer-plugins#1694](https://github.com/wazuh/wazuh-indexer-plugins/issues/1694) | Added Log test feature |
| [#55](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/55) | Added space persistence when navigate |
| [wazuh-dashboard-plugins#8164](https://github.com/wazuh/wazuh-dashboard-plugins/issues/8164) | Added Filters management feature |
| [#184](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/184) | Added clear space action to the Overview actions button |
| [#257](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/257) | Added modifiers in the dropdown inside the rule creation and edition form |
| [#307](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/307) | Added URL-based rule navigation from Log Test detection results |
| [#342](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/342) | Added `opensearch_security_analytics.disabledSettings` configuration to hide specific settings in the UI about Index discarded/unclassified events |
| [#356](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/356) | Added date formatter that respects the dateFormat advanced setting |
| [#382](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/382) | Added a callout to promote pending changes between spaces |
| [#430](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/430) | Unify search, Status/Integration filters and URL-persisted list state across Rules, Decoders, KVDBs, Integrations, Filters and Detectors; add a clickable Integration column CTA to jump to related Decoders/Rules/KVDBs and Detectors |
| [#459](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/459) | Added a documentation link and a brief explanation of each Trace level option to the Log test page |
| [#473](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/473) | Added a Cascade view to an integration's decoders that draws the parent hierarchy as a diagram, with a legend for each decoder state, path tracing on hover and warnings for parent cycles, external parents and truncated hierarchies |
| [#482](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/482) | Added a Visual Editor to the decoder form as an alternative to the YAML editor; anything it cannot represent is kept as it is |
| [#530](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/530) | Added a warning when the root decoder is cleared while the space still has decoders, KVDBs or filters, listing them and offering to clear the normalization resources |
| [#555](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/555) | Added the total results and an enabled/disabled bar under the search bar of every ruleset management table; the bar counts the whole table regardless of the search and filters, and selecting a status filters the table by it |
| [wazuh-dashboard-plugins#9438](https://github.com/wazuh/wazuh-dashboard-plugins/issues/9438) | Added a "First step: collect the log" section, with a documentation link, to the "How ruleset management works" panel |
| [wazuh-dashboard-plugins#9441](https://github.com/wazuh/wazuh-dashboard-plugins/issues/9441) | Added a help icon next to a disabled integration's status that says what disabled means and how to enable it, and an empty search now names the space it searched and offers to search the standard space |

### Changed

| Issue | Comment |
| ----- | ------- |
| [#10](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/10) | Renamed Log types to Integrations |
| [#10](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/10) | Restructured the Ruleset management main menu navigation |
| [#25](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/25) | Hide the Alerts, Correlations and Correlation rules apps from the Ruleset management navigation |
| [#51](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/51) | Changed the management of rules |
| [#51](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/51) | Renamed Detection rules to rules |
| [#110](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/110) | Updated Detectors management feature |
| [#162](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/162) | Rules table and details now display the real integration title |
| [#354](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/354) | Removed the getLogTypeLabel usage across Ruleset management |
| [#447](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/447) [#540](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/540) [#544](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/544) [#526](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/526) [#543](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/543) | Improved the Ruleset management UX: unified the user-facing terminology and documented it in `TERMINOLOGY.md`, said what each entity and space is for, added a "How ruleset management works" flyout, told the user what to do next on empty lists, replaced the log test status code with a plain-language verdict, gave the remaining dead ends a cause, paired asset identifiers with their name so the root decoder reads as a name instead of `decoder/core-wazuh-message/0`, labelled each compliance framework's values with its own unit, and made the space policy panel legible: consistent booleans, enrichments as badges, and a hint on every setting saying what it affects, named the Overview space menu Space actions, explained the policy switches in the edit form, named both spaces and when the change applies in the promotion toast, showed the rule level in log test as in the rule form, closed the in-progress toast of detector creation when the result arrives, and filled the detector data source with the data stream of the chosen integration's category, named decoders, KVDBs and filters by name instead of id in their success toasts, and named the target space and the space settings on the promote page, and said in log test that rules only run with an integration selected |
| [#471](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/471) | Renamed the user-facing "Security Analytics" references to "Ruleset management", including the navigation group label, the app title, the root breadcrumb and the "How ruleset management works" flyout |
| [#518](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/518) | Detectors, KVDBs, Decoders and Rules lists now show 50 rows per page by default and offer 10, 25, 50 and 100 rows per page |
| [#532](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/532) | The success toast shown after promoting a space or enabling an integration now says that the changes can take a few minutes to apply and to wait before testing them, and stays on screen longer |
| [#556](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/556) | Gave the Rule, Decoder, KVDB and Filter details flyouts one layout. The asset title is the heading. Enabled and Space, plus Rule level and Rule status for rules or Type for filters, sit next to the view switch. An overview shows the description at full width, hides empty fields and prints date-only values without a time. Detection, Check, MITRE ATT&CK, Compliance, Tags, False positive cases, Content and References are collapsible sections with counts. Long reference URLs are truncated, and IDs and hashes can be copied |
| [wazuh-dashboard-plugins#9461](https://github.com/wazuh/wazuh-dashboard-plugins/issues/9461) | Changed the **How ruleset management works** panel and the standard space description to say their content is synced from the CTI feed, which the indexer checks every hour by default, and link to **CTI feed** |
| [#550](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/550) | The disabled Edit, Delete, Create and Rearrange tooltips on Rules, Decoders, KVDBs, Filters and Integrations now explain that test and custom change only through promotion and that content is changed, removed or created in draft and promoted; the row Edit and Delete actions stay in the row actions menu, disabled, in those spaces, also on Filters and Integrations; the Integrations row gets an Edit action in draft that opens the integration in edit mode, and View stays inline in every space; the details page Edit and Delete tooltips say the same; the Custom space tooltips mention promoting through test; the Overview Space actions Edit and Clear space tooltips explain the same |
| [wazuh-dashboard#1779](https://github.com/wazuh/wazuh-dashboard/issues/1779) | Changed the Node.js version used for development and CI from `22.22.0` to `22.23.4` |
| [wazuh-dashboard#1816](https://github.com/wazuh/wazuh-dashboard/issues/1816) | Aligned dependency versions with 4.x |

### Removed

| Issue | Comment |
| ----- | ------- |
| [#10](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/10) | Removed Threat Intelligence section entirely |
| [#127](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/127) | Removed the Findings app from the Ruleset management plugin |

### Fixed

| Issue | Comment |
| ----- | ------- |
| [#7](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/7) | Fixed YAML Editor when creating or editing detection rules |
| [#39](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/39) | Fixed detection rule editor causing blank screen |
| [#487](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/487) | Fixed the rule YAML editor asking for a rule name, a field that no longer exists, instead of naming the title under metadata |
| [#314](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/314) | Fixed rule JSON viewer showing the detection field as a YAML string instead of a structured object |
| [#112](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/112) | Fixed data source didn't include data stream aliases for detector creation |
| [#188](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/188) | Fixed decoders form not handling request errors properly |
| [#195](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/195) | Fixed float numbers ending in .0 in the Decoders yaml editor being transformed into integers |
| [#246](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/246) | Fixed detector details failing to load right after detector creation |
| [#321](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/321) | Fixed integration documentation field being truncated in the details view |
| [#462](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/462) | Fixed policy update errors failing silently instead of showing an error toast |
| [#398](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/398) | Fixed duplicate submissions by adding a loading state to create, edit and delete buttons |
| [#497](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/497) | Fixed the side navigation not updating the displayed page after navigating away via the Ruleset management breadcrumb |
| [#401](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/401) | Fixed inconsistent error handling in operations with integrations, filters, decoders, kvdbs, detectors, rules and promotion to show the server error message |
| [#458](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/458) | Fixed the Create rule action in the Integration details Actions menu redirecting to a nonexistent app |
| [#463](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/463) | Fixed promote and policy retrieval/clear errors failing silently instead of showing an error toast |
| [#490](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/490) | Fixed write failures in Ruleset management printing the raw backend authorization exception — the username and its role bindings — in the error toast, and the integration form reporting a failed creation as a failed update |
| [#502](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/502) | Fixed the search box not matching partial text on KVDBs and decoder titles, and unified search, filtering and URL sync across Rules, Decoders and KVDBs |
| [#521](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/521) | Fixed the KVDB form silently dropping a content entry that has a value but no key; the entry now shows Key is required and blocks saving |
| [#525](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/525) | Fixed the create decoder, rule and KVDB forms giving no feedback when no integration is selected; the Integration field now asks to select one when it is left empty, and the YAML editor no longer lists validation errors before the first edit |
| [#542](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/542) | Fixed a decoder the engine rejects for a parser expression printing the engine's whole parser trace in the error toast; the toast now names the field and expression, marks the failing position, and keeps the trace behind Show details |
| [#539](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/539) | Fixed the create integration form marking Category and Author as errors while the title is being typed; a field is now marked only after the user leaves it or tries to submit |
| [#559](https://github.com/wazuh/wazuh-dashboard-security-analytics/issues/559) | Fixed the decoder editor's Definitions example, which used the `get_key_in` helper that 5.0.0 engines no longer load; it now uses `lookup` |
| [wazuh-dashboard-plugins#9802](https://github.com/wazuh/wazuh-dashboard-plugins/issues/9802) | Fixed numbers in the decoder YAML editor: a number such as `source.port: 30` no longer gets a schema warning, opening a decoder shows it as `30` instead of an `isLosslessNumber` object, and editing the YAML no longer saves it as `["object Object"]` |
| [wazuh-dashboard-plugins#9805](https://github.com/wazuh/wazuh-dashboard-plugins/issues/9805) | Fixed the integrations and filters searches in Overview filtering only on Enter; they now filter while typing, like the other ruleset management lists |

## Prior versions

