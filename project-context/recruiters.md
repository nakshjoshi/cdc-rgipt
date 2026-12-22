# Past recruiters

This is an internal source register for [the employer directory](../apps/web/content/past-recruiters.ts). Maintain a single public list across departments. Use the employer's name, optional search aliases and a local logo. Use the same record across multiple years. Placement totals come from [the published reports](https://www.rgipt.ac.in/en/page/rgipt-placement-status) and are calculated separately from the logo gallery.

## How to add or update a recruiter

1. Check the employer in a dated source. Add a season tag only when it appears in that report’s numbered list. The [2026–27 report](https://www.rgipt.ac.in/site/writereaddata/siteContent/202612140906483115RGIPT-PLACEMENT-DATA-AS-ON-12-12-2026.pdf) lists 38 employers including the combined MBA 2025–27 batch. The [2025–26 report](https://www.rgipt.ac.in/site/writereaddata/siteContent/202606220940036102RGIPT%20-%20PLACEMENT%20DATA%20AS%20ON%2020-06-2026.pdf) lists 61. These lists include on-campus and off-campus offers. Brochure-only entries appear in All seasons.
2. Keep the institution’s historical employer name where relevant. Aliases include IOCL for IndianOil, TCS for Tata Consultancy Services, and Reliance BP Mobility for Jio-bp. The 2025–26 report lists Launched and Launched Global separately. The 2026–27 report spells the employer “Neem Opal”. Better, Neem Opal, Angler, Classes, Hyperfin and Launched currently use text because the logo match is uncertain. The unlabelled purple hexagonal mark on the supplied page also appears in [the B.Tech admissions brochure](https://www.rgipt.ac.in/BTech-Admission-2026-27/assets/InformationBrochure_BTech_2026.pdf#page=13). Leave it unassigned until confirmed.
3. Add a verified mark to [images/recruiters](../apps/web/public/images/recruiters) using the filename stem in `logo`. The site serves local WebP files in a neutral white grid. Skip the logo field for a text-only listing. Record the source below.
4. The ordering of the list and `featuredTechnology` controls the opening screens. The order is editorial. It does not indicate hiring volume. Run `npm test` and, with the public dev server on port 3000, `node --test tests/homepage.mjs`.

## Filter definitions

- **Public sector** covers government enterprises and government-controlled subsidiaries in the historic material, including entities in the [2024–25](https://www.rgipt.ac.in/site/writereaddata/siteContent/202509161727502061PlacementData_16-09-2025.pdf) and [2021–22](https://www.rgipt.ac.in/site/writereaddata/siteContent/202404291554271162Placement%20Status%202022.pdf) lists. See the [Ministry of Petroleum and Natural Gas](https://mopng.gov.in/ministry/our-organization), [HPCL subsidiaries](https://www.hindustanpetroleum.com/Joint%20Ventures%20and%20subsidiaries), [Numaligarh Refinery](https://mopng.gov.in/en/refining/nrl) and [Engineers India](https://mopng.gov.in/en/refining/engineers-india-limited). Joint venture participation alone does not qualify.
- **Technology** is a browsing category for employers in software, data and AI, IT services, digital platforms and electronics. It describes employers and makes no claims about individual job profiles, hiring departments or disciplines. Examples include [industrial AI at Algo8](https://algo8.ai/faqs), [agricultural robotics at Altersage](https://www.altersageinnovations.com/), [subsurface analytics at Telesto](https://www.telestoenergy.com/), [data services at WNS](https://www.wns.com/wns-forrester-global-analytics-survey/index.html) and [enterprise IT at Youngsoft](https://www.youngsoft.in/). Mark the record with `technology: true` after review. Sector and season filters combine independently.

## Logo sources by filename

- The supplied *CSE Placement Brochure 2023-27.pdf*, printed page 20, supplied the following marks. amazon, flipkart, visa, adobe, jp-morgan, reliance, accenture, siemens, baker-hughes, groww, tcs, maersk, algo8, amber, armada, capillary, caterpillar, clarity, corizo, crio, delhivery, exotel, futures-first, halliburton, harman, hls-asia, humanbit, jindal-steel, launched-global, learnflu, ray-vector, swiss-re, techolution, thomson-reuters, unlox, purple-hexagon.
- [Institute placement brochure 2026–27, PDF page 22](https://rgipt.ac.in/pdf/CDC/Placement_Brochure_2026-27.pdf#page=22) supplied cognizant, deloitte, morgan-stanley, wipro, phonepe, infosys, sophrosyne, finastra, quest-global, byjus, ribbon, wns, quinbay, otto-digital, tata-1mg, ongc, gail, oil-india, indianoil, hpcl, opal, mrpl, mahanagar-gas, bharat-oman, hmel, tata-steel, torrent-gas, jio-bp, exxonmobil, l-and-t, jsw, o-health, kpmg, bny-mellon, pwc, cipla, linfox.
- [Assam Energy Institute 2025–26, PDF page 20](https://rgipt.ac.in/pdf/AEI/TP/TP-BROCHURE_2025-26.pdf#page=20) supplied nrl, luit-minerals, berger, bcpl, jaybee, britannia, dalmia, toyo-ink, ashoka, subros, tcpl, brahmaputra, ocs, paleozoic, aequs, sse, krishna, trtc, nippon-power, otis.
- The supplied placement announcements for the 2023–27 batch supplied altersage, bnp-paribas, bain-and-company, fwc, namekart.

### Individual sources

- [aliens-group](https://www.aliensgroup.in/icons/aliensgroupnavlogo.svg)
- [arrowhead](https://arrowhead.ai/assets/logo.svg)
- [asel](https://antelopusenergy.com/wp-content/uploads/2026/02/Antelopus-Selan-Logo-e1791524510817.png)
- [asyvyas](https://asyvyas.in/assets/logo.svg)
- [bpcl](https://www.bharatpetroleum.in/images/BPCL_transparent_logo_new.png)
- [credresolve](https://credresolve.com/assets/credresolve-logo-INEpvixZ.png)
- [cristol](https://cristol.co.in/assets/img/CristolLogo-new.webp)
- [eil](https://engineersindia.com/storage/2019/01/eil_eng_logo.jpg)
- [gasonet](https://www.gasonet.in/images/logo.webp)
- [glance](https://glance.com/images/v3/Glance-AI-logo.webp)
- [gravity](https://vivid-cow-9924242169.media.strapiapp.com/gravity_logo_solid_03077ba022.svg)
- [gspc](https://upload.wikimedia.org/wikipedia/en/3/34/Gujarat_State_Petroleum_Corporation.svg)
- [hrrl](https://apps.hrrl.in/HrrlApps/HRRL_Canteen/Images/HRRLlogo.png)
- [inlane](https://inlane.in/LANE_LOGO.svg)
- [internsveda](https://rgipt.ac.in/site/writereaddata/UploadNews/pdf/C_202512161036526379.pdf)
- [ioagpl](https://ioagpl.com/wp-content/uploads/2021/10/IOAG-logo-1.png)
- [isrpl](http://isrpl.co.in/images/weblogo.png)
- [kasparro](https://kasparro.com/brand/favicon.svg)
- [kimberlite](https://kimberlitechemicals.com/logo/Kimberlite-Logo.jpg)
- [knowbe4](https://www.knowbe4.com/hubfs/knowbe4-logo-blk-orange-cropped-rgb_fixed.svg)
- [korlance](https://korlance.in/korlance-logo.png)
- [kotak](https://www.kotakpetro.com/img/logo.png)
- [nutsley](https://nutsley.com/logo.webp)
- [oilmax](https://www.oilmax.in/images/logo/header-logo.svg)
- [orangecat](https://orangecat.ai/orangecat.png)
- [pratilipi](https://www.pratilipi.com/images/logo.webp)
- [pricewatch](https://www.price-watch.ai/wp-content/uploads/2024/11/Price-Watch-TM-Logo.svg)
- [sairish](https://www.rgipt.ac.in/site/writereaddata/UploadNews/pdf/C_202604081049249154.pdf)
- [sapient](https://www.publicissapient.com/)
- [screenify](https://screenify.in/logo-icon.png)
- [slb](https://www.slb.com/-/media/images/logo/SLB_Logo_Positive_RGB_TM.svg)
- [sp-global](https://cdn.spgi.spglobal.com/spg/platform/5587274/browser/Content/images/spg_bar_rgb_pos_dark.png)
- [sunpetro](https://www.sunpetro.com/wp-content/uploads/2024/07/cropped-SunPetro-LOGO-2.png)
- [tech-mahindra](https://www.techmahindra.com/themes/custom/techm/logo-print.png)
- [telesto](https://cdn.energydais.com/media/images/0092p20190618152801_207385.pdf#page=1)
- [tennr](https://www.tennr.com/)
- [youngsoft](https://www.youngsoft.in/wp-content/uploads/sites/7/2024/12/Youngsoft-India-1.png)
