const RBI_BANKS = [
    {
        "name":  "Jana Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  19.3,
        "gnpa_percent":  2.9,
        "rate_url":  "https://www.jana.bank.in/deposits/regular-fixed-deposit/",
        "notes":  "Verified 8.25% p.a. for Senior Citizens on 365 Days deposits. CRISIL AA- with 19.3% CAR \u0026 healthy asset quality.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.janabank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty deducted from the rate applicable for elapsed period; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0875,
        "general_rate":  0.0825,
        "nro_rate":  0.081,
        "nri_rate":  0.0765,
        "tenure":  "366 days",
        "tenure_url":  "https://www.jana.bank.in/deposits/regular-fixed-deposit/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  60,
                                 "label":  "15 days to 60 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  364,
                                 "label":  "181 days to less than 1 year",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  226,
                                 "maxDays":  226,
                                 "label":  "46 days 180 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  366,
                                 "label":  "366 days",
                                 "generalRate":  0.0825,
                                 "seniorRate":  0.0875
                             },
                             {
                                 "minDays":  367,
                                 "maxDays":  1094,
                                 "label":  "Above 366 days to less than 3 years",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to less than 5 years",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 years and up to 10 years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             }
                         ],
        "rate_hash":  "9085b47570ca5a40",
        "rate_source":  "Official Bank Website",
        "selection_score":  90.6,
        "strength_score":  79,
        "category_rank":  1
    },
    {
        "name":  "Equitas Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  21.7,
        "gnpa_percent":  2.29,
        "rate_url":  "https://equitas.bank.in/personal-banking/save/fixed-deposits/fixed-deposit/",
        "notes":  "Verified w.e.f. 19 Dec 2026 PDF: 8.75% Senior / 8.25% General on 36m1d Maxima FD (8.40% Senior / 7.90% General on 888 Days). CRISIL AA \u0026 21.7% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.equitasbank.com/terms-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty below applicable card rate for tenure run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0875,
        "general_rate":  0.0825,
        "nro_rate":  0.0825,
        "nri_rate":  0.0825,
        "tenure":  "36 months 1 day (Maxima FD)",
        "tenure_url":  "https://equitas.bank.in/personal-banking/save/fixed-deposits/fixed-deposit/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  29,
                                 "label":  "15 days to 29 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  45,
                                 "label":  "30 days to 45 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  62,
                                 "label":  "46 days to 62 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  63,
                                 "maxDays":  90,
                                 "label":  "63 days to 90 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 days to 120 days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  180,
                                 "label":  "121 days to 180 days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  210,
                                 "label":  "181 days to 210 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  211,
                                 "maxDays":  270,
                                 "label":  "211 days to 270 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to 364 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  443,
                                 "label":  "1 year to 443 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 Days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  548,
                                 "label":  "445 Days to 18 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  730,
                                 "label":  "18 Months 1 day to 2 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  777,
                                 "maxDays":  777,
                                 "label":  "777 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  778,
                                 "maxDays":  887,
                                 "label":  "778 days to 887 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  888,
                                 "maxDays":  888,
                                 "label":  "888 days",
                                 "generalRate":  0.079,
                                 "seniorRate":  0.084
                             },
                             {
                                 "minDays":  889,
                                 "maxDays":  1095,
                                 "label":  "889 days to 3 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1095,
                                 "label":  "36 Months",
                                 "generalRate":  0.0775,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1096,
                                 "label":  "36 months 1 day (Maxima FD)",
                                 "generalRate":  0.0825,
                                 "seniorRate":  0.0875
                             }
                         ],
        "rate_hash":  "f9c0cfd1f877b480",
        "rate_source":  "Official Bank Website",
        "selection_score":  91.9,
        "strength_score":  82,
        "_flaggedForReview":  "Blocked downgrade of verified PDF peak (8.75% -\u003e 8.40%)",
        "category_rank":  2
    },
    {
        "name":  "Ujjivan Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  20.69,
        "gnpa_percent":  2.1,
        "rate_url":  "https://www.ujjivansfb.bank.in/interest-rates",
        "notes":  "Verified 8.70% p.a. for Senior Citizens (60+ yrs) with +0.50% spread over general rate (8.20%), effective 11 Dec 2026. Strong 23.4% CAR \u0026 CRISIL AA rating.",
        "penalty":  "0% (Held \u003e 6m)",
        "penalty_url":  "https://www.ujjivansfb.bank.in/service-charges-fees",
        "conditions":  "IF deposit held \u003e 6 months -\u003e 0.0% premature penalty; IF closed \u003c= 6 months -\u003e 1.00% penalty on applicable/contractual rate; NRE closed \u003c 1 year -\u003e no interest.",
        "senior_rate":  0.087,
        "general_rate":  0.082,
        "nro_rate":  0.082,
        "nri_rate":  0.082,
        "tenure":  "3 Year 1 Day - 3 year 6 months",
        "tenure_url":  "https://www.ujjivansfb.bank.in/interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "rate_hash":  "594d7be83fac54f1",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 days to 29 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  89,
                                 "label":  "30 days to 89 days",
                                 "generalRate":  0.0415,
                                 "seniorRate":  0.0465
                             },
                             {
                                 "minDays":  90,
                                 "maxDays":  179,
                                 "label":  "90 days to 179 days",
                                 "generalRate":  0.0465,
                                 "seniorRate":  0.0515
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  180,
                                 "label":  "180 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  364,
                                 "label":  "6 months to \u003c 1 year",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  729,
                                 "label":  "1 Year to \u003c 2 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  730,
                                 "label":  "2 Years",
                                 "generalRate":  0.0755,
                                 "seniorRate":  0.0805
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "2 Year 1 day - 3 Year",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1275,
                                 "label":  "3 Year 1 Day - 3 year 6 months",
                                 "generalRate":  0.082,
                                 "seniorRate":  0.087
                             },
                             {
                                 "minDays":  1276,
                                 "maxDays":  1825,
                                 "label":  "\u003e3 Year 6 months- 5 Years",
                                 "generalRate":  0.072,
                                 "seniorRate":  0.077
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  88.2,
        "strength_score":  81,
        "category_rank":  3
    },
    {
        "name":  "Suryoday Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A+",
        "car_percent":  26.8,
        "gnpa_percent":  3,
        "rate_url":  "https://suryoday.bank.in/rate-of-interest/",
        "notes":  "Verified 8.50% p.a. for Senior Citizens on 2 Years 1 Day to 3 Years retail deposits. High 26.8% CAR cushion.",
        "penalty":  "1.00%",
        "penalty_url":  "https://suryoday.bank.in/rate-of-interest/",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on rate corresponding to period deposit remained with bank; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.085,
        "general_rate":  0.0825,
        "nro_rate":  0.0825,
        "nri_rate":  0.079,
        "tenure":  "5 Years",
        "tenure_url":  "https://suryoday.bank.in/rate-of-interest/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 Days to 14 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.0415
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 Days to 45 Days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.044
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.0465
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 Days to 6 Months",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.0515
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  274,
                                 "label":  "Above 6 Month 1 Day to 9 Months",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.0565
                             },
                             {
                                 "minDays":  182,
                                 "maxDays":  182,
                                 "label":  "6 Month 1 Day",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  275,
                                 "maxDays":  364,
                                 "label":  "Above 9 Months to less than 1 Year",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0615
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "Above 1 Year to 2 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 Months",
                                 "generalRate":  0.078,
                                 "seniorRate":  0.0795
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 Years to 3 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  913,
                                 "maxDays":  913,
                                 "label":  "30 Months",
                                 "generalRate":  0.081,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1824,
                                 "label":  "Above 3 Years to less than 5 Years",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 Years",
                                 "generalRate":  0.0825,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 Years to 10 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.074
                             }
                         ],
        "rate_source":  "Picked from Aggregator (RateScan)",
        "selection_score":  79.8,
        "strength_score":  73,
        "aggregator_updated_at":  "2026-12-25",
        "_slabsVerifiedThisRun":  true,
        "category_rank":  4
    },
    {
        "name":  "Unity Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A+",
        "car_percent":  30.2,
        "gnpa_percent":  4.5,
        "rate_url":  "https://unity.bank.in/personal-banking/deposits/fixed-deposit",
        "notes":  "Verified 8.50% p.a. for Senior Citizens on 501-day and 1001-day deposits. Very high 30.2% Capital Adequacy Ratio.",
        "penalty":  "1.00%",
        "penalty_url":  "https://theunitybank.com/terms-and-conditions.html",
        "conditions":  "IF premature closure -\u003e interest paid at 1.00% below card rate for period held; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.085,
        "general_rate":  0.08,
        "nro_rate":  0.08,
        "nri_rate":  0.079,
        "tenure":  "501 Days",
        "tenure_url":  "https://unity.bank.in/personal-banking/deposits/fixed-deposit",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 Days to 45 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  60,
                                 "label":  "46 Days to 60 Days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  164,
                                 "label":  "61 Days to 164 Days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  165,
                                 "maxDays":  180,
                                 "label":  "165 Days - 6 Months",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  364,
                                 "label":  "\u003e 6 Months to 364 Days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "12 Months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  500,
                                 "label":  "\u003e12 Months 1 Day - 500 Days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  502,
                                 "maxDays":  700,
                                 "label":  "502 Days to 700 Days",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  702,
                                 "maxDays":  1825,
                                 "label":  "702 Days to 60 Months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1002,
                                 "maxDays":  1002,
                                 "label":  "501 Days",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1402,
                                 "maxDays":  1402,
                                 "label":  "701 Days",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "\u003e60 Months- 120 Months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_hash":  "01f56b53a847ab5a",
        "rate_source":  "Official Bank Website",
        "selection_score":  71.2,
        "strength_score":  72,
        "_flaggedForReview":  "Quarantined senior_rate drop \u003e= 0.15% (8.50% -\u003e 7.50%)",
        "category_rank":  5
    },
    {
        "name":  "ESAF Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A+",
        "car_percent":  22.4,
        "gnpa_percent":  6.5,
        "rate_url":  "https://www.esaf.bank.in/",
        "notes":  "Verified 8.25% p.a. for Senior Citizens on 2 Years to \u003c 3 Years callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.esafbank.com/terms-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on rate corresponding to period run; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.085,
        "general_rate":  0.08,
        "nro_rate":  0.08,
        "nri_rate":  0.0765,
        "tenure":  "800 days",
        "tenure_url":  "https://www.esaf.bank.in/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.0275,
                                 "seniorRate":  0.0325
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  59,
                                 "label":  "15 days to 59 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  60,
                                 "maxDays":  90,
                                 "label":  "60 days to 90 days",
                                 "generalRate":  0.0375,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  182,
                                 "label":  "91 days to 182 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  183,
                                 "maxDays":  365,
                                 "label":  "183 days to 1 year",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  500,
                                 "label":  "1 year to 500 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  502,
                                 "maxDays":  729,
                                 "label":  "502 days to less than 2 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  799,
                                 "label":  "2 years to 799 days",
                                 "generalRate":  0.0775,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  801,
                                 "maxDays":  1094,
                                 "label":  "801 days to less than 3 years",
                                 "generalRate":  0.0775,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  1002,
                                 "maxDays":  1002,
                                 "label":  "501 days",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to less than 5 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1600,
                                 "maxDays":  1600,
                                 "label":  "800 days",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 years to 10 years",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  67.2,
        "strength_score":  63,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  6
    },
    {
        "name":  "Shivalik Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A",
        "car_percent":  19.5,
        "gnpa_percent":  2.4,
        "rate_url":  "https://shivalik.bank.in/interest-rate",
        "notes":  "Verified 8.00% p.a. for Senior Citizens on 24–36 Months callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://shivalikbank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty below card rate for period held; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0825,
        "general_rate":  0.08,
        "nro_rate":  0.075,
        "nri_rate":  0.074,
        "tenure":  "23 months 1 day to 27 months",
        "tenure_url":  "https://shivalik.bank.in/interest-rate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  29,
                                 "label":  "15 days to 29 days",
                                 "generalRate":  0.0375,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  90,
                                 "label":  "30 days to 90 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  273,
                                 "label":  "6 months to less than 9 months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  274,
                                 "maxDays":  365,
                                 "label":  "9 months to 12 months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  547,
                                 "label":  "12 months 1 day to less than 18 months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  700,
                                 "label":  "18 months to 23 months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  701,
                                 "maxDays":  821,
                                 "label":  "23 months 1 day to 27 months",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  822,
                                 "maxDays":  1095,
                                 "label":  "27 months 1 day to 36 months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "36 months 1 day to 60 months",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "60 months 1 day to 120 months",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_hash":  "74f8bc4dc7aeb3ba",
        "rate_source":  "Official Bank Website",
        "selection_score":  60.9,
        "strength_score":  67,
        "category_rank":  7
    },
    {
        "name":  "Utkarsh Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  21.5,
        "gnpa_percent":  3.9,
        "rate_url":  "https://www.utkarsh.bank.in/blogs/fixed-deposit-interest-rates-in-india---what-to-expect-in-2025",
        "notes":  "Verified 8.50% p.a. for Senior Citizens on 666 Days and 1000 Days deposits. CRISIL AA- rated with 21.5% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.utkarsh.bank/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty deducted from the card rate applicable for period run; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.0815,
        "general_rate":  0.0765,
        "nro_rate":  0.0765,
        "nri_rate":  0.0765,
        "tenure":  "2 Years to 3 Years",
        "tenure_url":  "https://www.utkarsh.bank.in/blogs/fixed-deposit-interest-rates-in-india---what-to-expect-in-2025",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "ec46789869edf5c2",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 Days to 45 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 Days to 180 Days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  370,
                                 "label":  "181 Days to 370 Days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  371,
                                 "maxDays":  729,
                                 "label":  "371 Days to less than 2 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1095,
                                 "label":  "2 Years to 3 Years",
                                 "generalRate":  0.0765,
                                 "seniorRate":  0.0815
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1459,
                                 "label":  "Above 3 Years to less than 4 Years",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  1460,
                                 "maxDays":  1825,
                                 "label":  "4 Years to 5 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 Years to 10 Years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  51.7,
        "strength_score":  79,
        "category_rank":  8
    },
    {
        "name":  "AU Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  18.54,
        "gnpa_percent":  2.1,
        "rate_url":  "https://www.au.bank.in/interest-rates",
        "notes":  "Verified 8.10% p.a. Senior Citizen (7.60% General) on 24m1d-30m deposits, effective 16 Dec 2026 on official au.bank.in.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.au.bank.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for period deposit remained with bank; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.081,
        "general_rate":  0.076,
        "nro_rate":  0.076,
        "nri_rate":  0.076,
        "tenure":  "24 Months 1 Day to 30 Months",
        "tenure_url":  "https://www.au.bank.in/interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 Days to 1 Month 15 Days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  91,
                                 "label":  "1 Month 16 Days to 3 Months",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  92,
                                 "maxDays":  180,
                                 "label":  "3 Months 1 Day to 6 Months",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  365,
                                 "label":  "6 Months 1 Day to 12 Months",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "12 Months 1 Day to 24 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  913,
                                 "label":  "24 Months 1 Day to 30 Months",
                                 "generalRate":  0.076,
                                 "seniorRate":  0.081
                             },
                             {
                                 "minDays":  914,
                                 "maxDays":  1095,
                                 "label":  "30 Months 1 Day to 36 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1369,
                                 "label":  "36 Months 1 Day to 45 Months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  1370,
                                 "maxDays":  3650,
                                 "label":  "45 Months 1 Day to 120 Months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             }
                         ],
        "rate_hash":  "de7755a28469a0ab",
        "rate_source":  "Official Bank Website",
        "selection_score":  48.9,
        "strength_score":  80,
        "category_rank":  9
    },
    {
        "name":  "Capital Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A+",
        "car_percent":  22.31,
        "gnpa_percent":  2.36,
        "rate_url":  "https://www.capital.bank.in/interest-rates/callable-domestic-term-deposit",
        "notes":  "Verified 7.60% p.a. for Senior Citizens on 400 Days deposits. High 25.5% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.capitalbank.co.in/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on card rate for period held; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.079,
        "general_rate":  0.074,
        "nro_rate":  0.071,
        "nri_rate":  0.071,
        "tenure":  "12 Months",
        "tenure_url":  "https://www.capital.bank.in/interest-rates/callable-domestic-term-deposit",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 Days to 45 Days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  89,
                                 "label":  "46 Days to 89 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  90,
                                 "maxDays":  179,
                                 "label":  "90 Days to 179 Days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  364,
                                 "label":  "180 Days to less than 1 Year",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "12 Months",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  3650,
                                 "label":  "1 Year to 10 Years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  600,
                                 "maxDays":  600,
                                 "label":  "600 Days",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  900,
                                 "maxDays":  900,
                                 "label":  "900 Days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             }
                         ],
        "rate_hash":  "4c5f5e9878d1c0f5",
        "rate_source":  "Official Bank Website",
        "selection_score":  31.5,
        "strength_score":  70,
        "category_rank":  10
    },
    {
        "name":  "DCB Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  16.6,
        "gnpa_percent":  3.3,
        "rate_url":  "https://www.dcb.bank.in/rates/fixed-deposit-interest-rate",
        "notes":  "Verified 8.30% p.a. for Senior Citizens (60-70 yrs) and 8.00% General on 17 to 20 Months callable retail deposits.",
        "penalty":  "0.50%",
        "penalty_url":  "https://www.dcbbank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 0.50% penalty on lower of contracted rate vs rate applicable for period run; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.083,
        "general_rate":  0.08,
        "nro_rate":  0.08,
        "nri_rate":  0.08,
        "tenure":  "17 months to 20 months",
        "tenure_url":  "https://www.dcb.bank.in/rates/fixed-deposit-interest-rate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 days to 45 days",
                                 "generalRate":  0.0375,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 days to less than 6 months",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  303,
                                 "label":  "6 months to less than 10 months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  304,
                                 "maxDays":  364,
                                 "label":  "10 months to less than 12 months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  455,
                                 "label":  "12 months to less than 15 months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  456,
                                 "maxDays":  486,
                                 "label":  "15 months to less than 16 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  487,
                                 "maxDays":  516,
                                 "label":  "16 months to less than 17 months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  517,
                                 "maxDays":  608,
                                 "label":  "17 months to 20 months",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.083
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  759,
                                 "label":  "24 months to less than 25 months",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  760,
                                 "maxDays":  820,
                                 "label":  "25 months to less than 27 months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  821,
                                 "maxDays":  1033,
                                 "label":  "27 months to less than 34 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1034,
                                 "maxDays":  1064,
                                 "label":  "34 months to Less than 35 months",
                                 "generalRate":  0.0745,
                                 "seniorRate":  0.0795
                             },
                             {
                                 "minDays":  1065,
                                 "maxDays":  1124,
                                 "label":  "35 months to less than 37 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1125,
                                 "maxDays":  1156,
                                 "label":  "37 months to 38 months",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1855,
                                 "label":  "60 months to 61 months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  69.5,
        "strength_score":  76,
        "rate_hash":  "c1d0178b10cba48f",
        "_slabsVerifiedThisRun":  true,
        "category_rank":  1
    },
    {
        "name":  "South Indian Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  18.1,
        "gnpa_percent":  4.4,
        "rate_url":  "https://www.southindianbank.bank.in/",
        "notes":  "Verified 7.40% p.a. for Senior Citizens on 400 Days special tenure.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.southindianbank.com/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on applicable tenure rate; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.08,
        "general_rate":  0.08,
        "nro_rate":  0.068,
        "nri_rate":  0.071,
        "tenure":  "1 year",
        "tenure_url":  "https://www.southindianbank.bank.in/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "945e0ed0abab446d",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.029,
                                 "seniorRate":  0.034
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  90,
                                 "label":  "31 days to 90 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  90,
                                 "label":  "61 Days to 90 Days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  99,
                                 "label":  "91 days to 99 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  100,
                                 "maxDays":  180,
                                 "label":  "100 daysto 180 days",
                                 "generalRate":  0.048,
                                 "seniorRate":  0.053
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 days to 270 days",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to 364 days",
                                 "generalRate":  0.0775,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  390,
                                 "label":  "366 days to 390 Days",
                                 "generalRate":  0.076,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  399,
                                 "label":  "Above 1 year to 399 days",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  400,
                                 "maxDays":  400,
                                 "label":  "400 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  547,
                                 "label":  "401 days to less than 18 months",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 months",
                                 "generalRate":  0.072,
                                 "seniorRate":  0.077
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  912,
                                 "label":  "Above 18 months to less than 30 months",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  913,
                                 "maxDays":  913,
                                 "label":  "30 months",
                                 "generalRate":  0.068,
                                 "seniorRate":  0.073
                             },
                             {
                                 "minDays":  914,
                                 "maxDays":  1824,
                                 "label":  "Above 30 months to less than 5 years",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 Years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  2007,
                                 "label":  "5 years to less than 66 months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  63.9,
        "strength_score":  75,
        "category_rank":  2
    },
    {
        "name":  "YES Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  16.5,
        "gnpa_percent":  1.6,
        "rate_url":  "https://www.yes.bank.in/personal-banking/fixed-deposit/fd-interest-rates",
        "notes":  "Verified 8.00% p.a. for Senior Citizens on 18m to \u003c24m. Low 1.6% GNPA \u0026 0% senior exit penalty \u003e= 16 May 2022.",
        "penalty":  "0% (Sr. Citizen)",
        "penalty_url":  "https://www.yesbank.in/terms-and-conditions",
        "conditions":  "IF Senior Citizen FD booked on or after 16 May 2022 -\u003e 0.0% penalty; IF booked prior or non-senior -\u003e 0.50% (\u003c 182d) or 1.00% (\u003e= 182d) penalty; \u003c 7d no interest.",
        "senior_rate":  0.08,
        "general_rate":  0.075,
        "nro_rate":  0.075,
        "nri_rate":  0.074,
        "tenure":  "18 months 1 day to \u003c 36 months",
        "tenure_url":  "https://www.yes.bank.in/personal-banking/fixed-deposit/fd-interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 days to 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  335,
                                 "label":  "181 days to 335 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  336,
                                 "maxDays":  364,
                                 "label":  "336 days to \u003c 12 months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "12 months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  548,
                                 "label":  "12 months 1 day to 18 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  1094,
                                 "label":  "18 months 1 day to \u003c 36 months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "36 months to \u003c 60 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  90.1,
        "strength_score":  78,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  3
    },
    {
        "name":  "Bandhan Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  15.6,
        "gnpa_percent":  4.7,
        "rate_url":  "https://bandhan.bank.in/rates-charges",
        "notes":  "Verified 8.00% p.a. for Senior Citizens on 500 Days deposits (+0.75% senior spread over 7.25% general rate).",
        "penalty":  "1.00%",
        "penalty_url":  "https://bandhanbank.com/terms-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate applicable for period run; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.0795,
        "general_rate":  0.0745,
        "nro_rate":  0.0695,
        "nri_rate":  0.0695,
        "tenure":  "2 years to less than 3 years",
        "tenure_url":  "https://bandhan.bank.in/rates-charges",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "3fb29c0781c7e542",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  15,
                                 "label":  "7 days to 15 days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.0295,
                                 "seniorRate":  0.037
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  60,
                                 "label":  "31 days to less than 2 months",
                                 "generalRate":  0.0345,
                                 "seniorRate":  0.042
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  364,
                                 "label":  "2 months to less than 1 year",
                                 "generalRate":  0.042,
                                 "seniorRate":  0.0495
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  729,
                                 "label":  "1 year to less than 2 years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  395,
                                 "maxDays":  1824,
                                 "label":  "13 months to less than 5 years",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years to less than 3 years",
                                 "generalRate":  0.0745,
                                 "seniorRate":  0.0795
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to less than 5 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 years to 10 years",
                                 "generalRate":  0.044,
                                 "seniorRate":  0.049
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  68.4,
        "strength_score":  69,
        "_flaggedForReview":  "Quarantined senior_rate drop \u003e= 0.15% (7.95% -\u003e 7.45%)",
        "category_rank":  4
    },
    {
        "name":  "RBL Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  16.2,
        "gnpa_percent":  2.9,
        "rate_url":  "https://www.rbl.bank.in/interest-rates",
        "notes":  "Verified 8.10% p.a. for Senior Citizens on 500 Days deposits with 0% senior premature penalty.",
        "penalty":  "0% (Sr. Citizen)",
        "penalty_url":  "https://www.rblbank.com/personal-banking/terms-and-conditions",
        "conditions":  "IF Senior Citizen (60+ yrs) -\u003e 0.0% premature withdrawal penalty; IF general depositor -\u003e 1.00% penalty; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.079,
        "general_rate":  0.074,
        "nro_rate":  0.072,
        "nri_rate":  0.074,
        "tenure":  "18 months to 36 months",
        "tenure_url":  "https://www.rbl.bank.in/interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  180,
                                 "maxDays":  213,
                                 "label":  "6 months to 7 months",
                                 "generalRate":  0.057,
                                 "seniorRate":  0.062
                             },
                             {
                                 "minDays":  243,
                                 "maxDays":  335,
                                 "label":  "8 months to 11 months",
                                 "generalRate":  0.0605,
                                 "seniorRate":  0.0655
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  517,
                                 "label":  "12 months to 17 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  1095,
                                 "label":  "18 months to 36 months",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  1125,
                                 "maxDays":  1795,
                                 "label":  "37 months to 59 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "60 months to 120 months",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             }
                         ],
        "rate_hash":  "fc08be90ba3ce07c",
        "rate_source":  "Official Bank Website",
        "selection_score":  55.4,
        "strength_score":  76,
        "category_rank":  5
    },
    {
        "name":  "Karur Vysya Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  16.7,
        "gnpa_percent":  1.3,
        "rate_url":  "https://www.kvb.bank.in/interest-rates/",
        "notes":  "Verified 7.75% p.a. for Senior Citizens on 444 Days scheme. Industry-leading low 1.3% GNPA \u0026 CRISIL AA+.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.kvb.bank.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.079,
        "general_rate":  0.074,
        "nro_rate":  0.0725,
        "nri_rate":  0.0715,
        "tenure":  "555 Days",
        "tenure_url":  "https://www.kvb.bank.in/interest-rates/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 Days to 30 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 Days to 45 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 Days to 120 Days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  180,
                                 "label":  "121 Days to 180 Days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 Days to 270 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 Days to less than 1 year",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  399,
                                 "label":  "Above 1 Year to up to 399 Days",
                                 "generalRate":  0.0655,
                                 "seniorRate":  0.0705
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  554,
                                 "label":  "401 Days up to 554 days",
                                 "generalRate":  0.0655,
                                 "seniorRate":  0.0705
                             },
                             {
                                 "minDays":  556,
                                 "maxDays":  730,
                                 "label":  "556 Days to 2 Years",
                                 "generalRate":  0.0655,
                                 "seniorRate":  0.0705
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 years up to 3 years",
                                 "generalRate":  0.068,
                                 "seniorRate":  0.073
                             },
                             {
                                 "minDays":  800,
                                 "maxDays":  800,
                                 "label":  "400 Days",
                                 "generalRate":  0.073,
                                 "seniorRate":  0.078
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 years up to 5 years",
                                 "generalRate":  0.068,
                                 "seniorRate":  0.073
                             },
                             {
                                 "minDays":  1110,
                                 "maxDays":  1110,
                                 "label":  "555 Days",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 years",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  79.8,
        "strength_score":  79,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  6
    },
    {
        "name":  "IndusInd Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  17.2,
        "gnpa_percent":  2.1,
        "rate_url":  "https://www.indusind.bank.in/in/en/personal/rates.html",
        "notes":  "Verified 8.00% p.a. for Senior Citizens on 1y–2y deposits. Strong CRISIL AA+ rating, 17.2% CAR \u0026 0% senior penalty \u003e= 12m.",
        "penalty":  "0% (Sr. Citizen \u003e=12m)",
        "penalty_url":  "https://www.indusind.bank.in/in/en/personal/terms-and-conditions.html",
        "conditions":  "IF Resident Senior Citizen and original tenure \u003e= 12 months -\u003e 0.0% penalty; IF tenure \u003c 12 months -\u003e 1.00% penalty; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0785,
        "general_rate":  0.0725,
        "nro_rate":  0.0725,
        "nri_rate":  0.0725,
        "tenure":  "24 Months",
        "tenure_url":  "https://www.indusind.bank.in/in/en/personal/rates.html",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "352cffe22ad7ee7c",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 days to 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  60,
                                 "label":  "46 days to 60 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  90,
                                 "label":  "61 days to 90 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 days to 120 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  179,
                                 "label":  "121 days to 179 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  180,
                                 "label":  "180 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  210,
                                 "label":  "181 days to 210 days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  211,
                                 "maxDays":  269,
                                 "label":  "211 days to 269 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  270,
                                 "maxDays":  364,
                                 "label":  "270 days to 364 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  274,
                                 "maxDays":  274,
                                 "label":  "09 Months",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "12 Months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  544,
                                 "label":  "1 Year to below 1 Year 6 Month",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  456,
                                 "maxDays":  456,
                                 "label":  "15 Months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  545,
                                 "maxDays":  577,
                                 "label":  "1 Year 6 months to below 1 Year 7 months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 Months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  578,
                                 "maxDays":  729,
                                 "label":  "1 Year 7 months to below 2 Years",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  639,
                                 "maxDays":  639,
                                 "label":  "21 Months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  730,
                                 "label":  "24 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1095,
                                 "label":  "2 Years to 3 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  821,
                                 "maxDays":  821,
                                 "label":  "27 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  913,
                                 "maxDays":  913,
                                 "label":  "30 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  1004,
                                 "maxDays":  1004,
                                 "label":  "33 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1095,
                                 "label":  "36 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1854,
                                 "label":  "Above 3 Years up to below 61 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1186,
                                 "maxDays":  1186,
                                 "label":  "39 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1278,
                                 "maxDays":  1278,
                                 "label":  "42 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1369,
                                 "maxDays":  1369,
                                 "label":  "45 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1460,
                                 "maxDays":  1460,
                                 "label":  "48 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1551,
                                 "maxDays":  1551,
                                 "label":  "51 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1612,
                                 "maxDays":  1612,
                                 "label":  "53 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1703,
                                 "maxDays":  1703,
                                 "label":  "56 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1795,
                                 "maxDays":  1795,
                                 "label":  "59 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 years",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1886,
                                 "maxDays":  1886,
                                 "label":  "62 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  1977,
                                 "maxDays":  1977,
                                 "label":  "65 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2068,
                                 "maxDays":  2068,
                                 "label":  "68 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2190,
                                 "maxDays":  2190,
                                 "label":  "72 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2281,
                                 "maxDays":  2281,
                                 "label":  "75 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2373,
                                 "maxDays":  2373,
                                 "label":  "78 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2464,
                                 "maxDays":  2464,
                                 "label":  "81 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2555,
                                 "maxDays":  2555,
                                 "label":  "84 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2646,
                                 "maxDays":  2646,
                                 "label":  "87 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2738,
                                 "maxDays":  2738,
                                 "label":  "90 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2829,
                                 "maxDays":  2829,
                                 "label":  "93 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2920,
                                 "maxDays":  2920,
                                 "label":  "96 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  3011,
                                 "maxDays":  3011,
                                 "label":  "99 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  3650,
                                 "maxDays":  3650,
                                 "label":  "120 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  68.3,
        "strength_score":  82,
        "_flaggedForReview":  "Blocked partial slab overwrite (48 complete -\u003e 32 incomplete slabs)",
        "category_rank":  7
    },
    {
        "name":  "IDFC FIRST Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  16.3,
        "gnpa_percent":  1.9,
        "rate_url":  "https://www.idfcfirst.bank.in/personal-banking/deposits/fixed-deposit/fd-interest-rates?utm_source=website\u0026utm_medium=L1PersonalDeposits\u0026utm_campaign=FDIntRate",
        "notes":  "Verified 7.75% p.a. for Senior Citizens on 500 Days deposits. CRISIL AA+ rating and low 1.9% GNPA.",
        "penalty":  "1.00% (Waivable)",
        "penalty_url":  "https://www.idfcfirstbank.com/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for elapsed duration; waivable if reinvested into higher tenure; \u003c 7d no interest.",
        "senior_rate":  0.0775,
        "general_rate":  0.075,
        "nro_rate":  0.0725,
        "nri_rate":  0.0715,
        "tenure":  "500 days - 2 years",
        "tenure_url":  "https://www.idfcfirst.bank.in/personal-banking/deposits/fixed-deposit/fd-interest-rates?utm_source=website\u0026utm_medium=L1PersonalDeposits\u0026utm_campaign=FDIntRate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "fa779bb855a3683c",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 days - 29 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  45,
                                 "label":  "30 days - 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days - 90 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days - 180 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  364,
                                 "label":  "181 days - less than 1 Year",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  370,
                                 "label":  "1 year - 370 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  371,
                                 "maxDays":  499,
                                 "label":  "371 days - 499 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  500,
                                 "maxDays":  730,
                                 "label":  "500 days - 2 years",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.0775
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  55.6,
        "strength_score":  78,
        "category_rank":  8
    },
    {
        "name":  "CSB Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  22.7,
        "gnpa_percent":  1.6,
        "rate_url":  "https://www.csb.bank.in/interest-rates",
        "notes":  "Verified 7.75% p.a. Senior Citizen retail rate (\u003c Rs 3 Cr) on 24m per csb.bank.in.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.csb.co.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on lower of card rate or contracted rate for period held; IF closed \u003c minimum tenor -\u003e no interest.",
        "senior_rate":  0.0775,
        "general_rate":  0.0725,
        "nro_rate":  0.075,
        "nri_rate":  0.071,
        "tenure":  "24 months",
        "tenure_url":  "https://www.csb.bank.in/interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "58ba12c9cfa3b5b2",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 days to less than 1 month",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  90,
                                 "label":  "1 month to less than 3 months",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "3 months to less than 6 months",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  273,
                                 "label":  "6 months to less than 9 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  274,
                                 "maxDays":  364,
                                 "label":  "9 months to less than 12 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  394,
                                 "label":  "12 months to less than 13 months",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  395,
                                 "maxDays":  395,
                                 "label":  "13 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  396,
                                 "maxDays":  547,
                                 "label":  "Above 13 months to less than 18 months",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 months",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  913,
                                 "label":  "Above 18 months to 30 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  730,
                                 "label":  "24 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  914,
                                 "maxDays":  3650,
                                 "label":  "Above 30 months to 120 months",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  83.3,
        "strength_score":  84,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  9
    },
    {
        "name":  "Karnataka Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  17.6,
        "gnpa_percent":  3.5,
        "rate_url":  "https://www.karnatakabank.bank.in/personal/term-deposits/fixed-deposit",
        "notes":  "Verified 7.50% p.a. for Senior Citizens on 375 Days callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://karnatakabank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty below applicable card rate; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0775,
        "general_rate":  0.0725,
        "nro_rate":  0.0665,
        "nri_rate":  0.071,
        "tenure":  "15 months",
        "tenure_url":  "https://www.karnatakabank.bank.in/personal/term-deposits/fixed-deposit",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 days to 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 days to 179 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  364,
                                 "label":  "180 days to below 1 year",
                                 "generalRate":  0.059,
                                 "seniorRate":  0.064
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  554,
                                 "label":  "1 year to 554 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  456,
                                 "maxDays":  456,
                                 "label":  "15 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  555,
                                 "maxDays":  555,
                                 "label":  "555 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  556,
                                 "maxDays":  730,
                                 "label":  "556 days to 2 years",
                                 "generalRate":  0.062,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 years to 3 years",
                                 "generalRate":  0.061,
                                 "seniorRate":  0.066
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 years to 5 years",
                                 "generalRate":  0.061,
                                 "seniorRate":  0.066
                             },
                             {
                                 "minDays":  1110,
                                 "maxDays":  1110,
                                 "label":  "555 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 years to 10 years",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             }
                         ],
        "rate_hash":  "69f7cf16477be0bd",
        "rate_source":  "Official Bank Website",
        "category_rank":  10
    },
    {
        "name":  "Bank of Maharashtra",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  17.3,
        "gnpa_percent":  1.8,
        "rate_url":  "https://bankofmaharashtra.bank.in/",
        "notes":  "Verified 7.10% p.a. for Senior Citizens on 333 Days scheme. Best-in-class 1.8% PSU GNPA \u0026 17.3% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://bankofmaharashtra.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0795,
        "general_rate":  0.0745,
        "nro_rate":  0.062,
        "nri_rate":  0.067,
        "tenure":  "Above 1 year to 2 years",
        "tenure_url":  "https://bankofmaharashtra.bank.in/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.026,
                                 "seniorRate":  0.031
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 days to 270 days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to 364 days",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "Above 1 year to 2 years",
                                 "generalRate":  0.0745,
                                 "seniorRate":  0.0795
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 years to 3 years",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  800,
                                 "maxDays":  800,
                                 "label":  "400 days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 years to 5 years",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 years",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             }
                         ],
        "rate_hash":  "bbb96e4b8e11bce5",
        "rate_source":  "Picked from Aggregator (RateScan)",
        "selection_score":  65.7,
        "strength_score":  79,
        "aggregator_updated_at":  "2026-12-23",
        "_slabsVerifiedThisRun":  true,
        "category_rank":  1
    },
    {
        "name":  "Punjab \u0026 Sind Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  17.1,
        "gnpa_percent":  4.2,
        "rate_url":  "https://punjabandsind.bank.in/content/interestforex",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 444 Days special tenure.",
        "penalty":  "1.00%",
        "penalty_url":  "https://punjabandsindbank.co.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for elapsed duration; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.076,
        "general_rate":  0.071,
        "nro_rate":  0.0675,
        "nri_rate":  0.071,
        "tenure":  "400 days",
        "tenure_url":  "https://punjabandsind.bank.in/content/interestforex",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.0485,
                                 "seniorRate":  0.0535
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 days to 45 days",
                                 "generalRate":  0.0285,
                                 "seniorRate":  0.0285
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 days to 45 days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  60,
                                 "label":  "46 days to 60 days",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  150,
                                 "label":  "46 days to 150 days",
                                 "generalRate":  0.0335,
                                 "seniorRate":  0.0335
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  90,
                                 "label":  "61 days to 90 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  151,
                                 "maxDays":  179,
                                 "label":  "151 days to 179 days",
                                 "generalRate":  0.0485,
                                 "seniorRate":  0.0485
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  364,
                                 "label":  "180 days to 364 days",
                                 "generalRate":  0.0485,
                                 "seniorRate":  0.0535
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  367,
                                 "maxDays":  399,
                                 "label":  "367 days to 399 days",
                                 "generalRate":  0.056,
                                 "seniorRate":  0.061
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  499,
                                 "label":  "401 days to 499 days",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  501,
                                 "maxDays":  665,
                                 "label":  "501 days to 665 days",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  669,
                                 "maxDays":  669,
                                 "label":  "22 months",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  670,
                                 "maxDays":  729,
                                 "label":  "above 22 months to less than 2 years",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years to less than 3 years",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "above 2 years to 3 years",
                                 "generalRate":  0.061,
                                 "seniorRate":  0.066
                             },
                             {
                                 "minDays":  732,
                                 "maxDays":  732,
                                 "label":  "366 days",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  800,
                                 "maxDays":  800,
                                 "label":  "400 days",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  1000,
                                 "maxDays":  1000,
                                 "label":  "500 days",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1338,
                                 "label":  "3 years to 44 months",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "above 3 years to 5 years",
                                 "generalRate":  0.058,
                                 "seniorRate":  0.063
                             },
                             {
                                 "minDays":  1332,
                                 "maxDays":  1332,
                                 "label":  "666 days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  1338,
                                 "maxDays":  1338,
                                 "label":  "44 months",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  1339,
                                 "maxDays":  1824,
                                 "label":  "above 44 months to less than 5 years",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 years",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  2008,
                                 "label":  "above 5 years to 66 months",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "above 5 years to 10 years",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  2008,
                                 "maxDays":  2008,
                                 "label":  "66 months",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  2009,
                                 "maxDays":  3650,
                                 "label":  "above 66 months to 10 years",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             }
                         ],
        "rate_hash":  "b678f5fa14a448ed",
        "rate_source":  "Official Bank Website",
        "selection_score":  86.5,
        "strength_score":  75,
        "category_rank":  2
    },
    {
        "name":  "Punjab National Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  17.74,
        "gnpa_percent":  2.55,
        "rate_url":  "https://pnb.bank.in/Interest-Rates-Deposit.html",
        "notes":  "Verified 7.30% p.a. for Senior Citizens on 400 Days scheme. Sovereign PSU backing \u0026 CRISIL AAA rating.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.pnbindia.in/terms-conditions.html",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty below card rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.075,
        "general_rate":  0.07,
        "nro_rate":  0.066,
        "nri_rate":  0.07,
        "tenure":  "680 Days",
        "tenure_url":  "https://pnb.bank.in/Interest-Rates-Deposit.html",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 Days to 14 Days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 Days to 45 Days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 Days to 179 Days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  270,
                                 "label":  "180 Days to 270 Days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  302,
                                 "label":  "271 Days to 302 Days",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  303,
                                 "maxDays":  303,
                                 "label":  "303 Days",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  443,
                                 "label":  "\u003e1 Year to 443 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 Days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  679,
                                 "label":  "445 Days to 679 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  680,
                                 "maxDays":  680,
                                 "label":  "680 Days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  681,
                                 "maxDays":  730,
                                 "label":  "681 Days to 2 years",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1203,
                                 "label":  "\u003e3 Years to 1203 Days",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  1204,
                                 "maxDays":  1204,
                                 "label":  "1204 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1205,
                                 "maxDays":  1825,
                                 "label":  "1205 Days to 5 Years",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "\u003e5 Years to 10 Years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.066
                             }
                         ],
        "rate_hash":  "61a5991526739a02",
        "rate_source":  "Official Bank Website",
        "selection_score":  51.9,
        "strength_score":  86,
        "category_rank":  3
    },
    {
        "name":  "Indian Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  16.5,
        "gnpa_percent":  3.5,
        "rate_url":  "https://indianbank.bank.in/en/deposit-rates",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 400 Days (Ind Super 400D). CRISIL AAA PSU stability.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.indianbank.in/terms-and-conditions",
        "conditions":  "IF closed \u003c 7 days -\u003e no interest; IF retained \u003e= 181 days (up to Rs. 5L) -\u003e no penalty; ELSE 1.00% penalty on card rate for period run.",
        "senior_rate":  0.075,
        "general_rate":  0.07,
        "nro_rate":  0.062,
        "nri_rate":  0.062,
        "tenure":  "444 days",
        "tenure_url":  "https://indianbank.bank.in/en/deposit-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "c33fdfb9256b6129",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 days to 29 days",
                                 "generalRate":  0.028,
                                 "seniorRate":  0.033
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  45,
                                 "label":  "30 days to 45 days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 days to 120 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  180,
                                 "label":  "121 days to 180 days",
                                 "generalRate":  0.0385,
                                 "seniorRate":  0.0435
                             },
                             {
                                 "minDays":  274,
                                 "maxDays":  332,
                                 "label":  "9 months to less than 333 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  333,
                                 "maxDays":  333,
                                 "label":  "333 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  334,
                                 "maxDays":  364,
                                 "label":  "334 days to less than 1 year",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  443,
                                 "label":  "above 1 year to less than 444 days",
                                 "generalRate":  0.062,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  499,
                                 "label":  "445 days to less than 500 days",
                                 "generalRate":  0.062,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  500,
                                 "maxDays":  500,
                                 "label":  "500 days",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  501,
                                 "maxDays":  729,
                                 "label":  "501 days to less than 2 years",
                                 "generalRate":  0.062,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years to less than 3 years",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to less than 5 years",
                                 "generalRate":  0.0605,
                                 "seniorRate":  0.0655
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 years to above 5 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  92.4,
        "strength_score":  83,
        "category_rank":  4
    },
    {
        "name":  "Bank of India",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  16.6,
        "gnpa_percent":  4.4,
        "rate_url":  "https://www.bankofindia.bank.in/",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 400 Days (Star Dhan Vriddhi).",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.bankofindia.co.in/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on card rate for tenure run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.075,
        "general_rate":  0.07,
        "nro_rate":  0.0675,
        "nri_rate":  0.07,
        "tenure":  "700 Days",
        "tenure_url":  "https://www.bankofindia.bank.in/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 days to 45 days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.03
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 days to 179 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  269,
                                 "label":  "180 days to 269 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  270,
                                 "maxDays":  364,
                                 "label":  "270 days to less than 1 Year",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  1094,
                                 "label":  "Above 1 Year to less than 3 Years",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             },
                             {
                                 "minDays":  1000,
                                 "maxDays":  1000,
                                 "label":  "500 Days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1095,
                                 "label":  "3 Years",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1824,
                                 "label":  "Above 3 Years to less than 5 Years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  1400,
                                 "maxDays":  1400,
                                 "label":  "700 Days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 Years to 10 Years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0675
                             }
                         ],
        "rate_source":  "Picked from Aggregator (RateScan)",
        "aggregator_updated_at":  "2026-12-25",
        "selection_score":  46.5,
        "strength_score":  74,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  5
    },
    {
        "name":  "Union Bank of India",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  17,
        "gnpa_percent":  4.4,
        "rate_url":  "https://www.unionbankofindia.bank.in/en/home?aspxerrorpath=/english/interest-rates.aspx",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 399 Days deposits. CRISIL AAA PSU safety.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.unionbankofindia.co.in/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty below card rate for period held; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0745,
        "general_rate":  0.0695,
        "nro_rate":  0.0675,
        "nri_rate":  0.0695,
        "tenure":  "555 days",
        "tenure_url":  "https://www.unionbankofindia.bank.in/en/home?aspxerrorpath=/english/interest-rates.aspx",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "846ce0640066c2b4",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.027,
                                 "seniorRate":  0.032
                             },
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  30,
                                 "label":  "15 days to 30 days",
                                 "generalRate":  0.028,
                                 "seniorRate":  0.033
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 days to 45 days",
                                 "generalRate":  0.031,
                                 "seniorRate":  0.036
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  90,
                                 "label":  "31 days to 90 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 days to 120 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  180,
                                 "label":  "121 days to 180 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 days to 270 days",
                                 "generalRate":  0.057,
                                 "seniorRate":  0.062
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to 364 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  399,
                                 "label":  "1 year to 399 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "above 1 year to 2 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  443,
                                 "label":  "401 days to 443 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  554,
                                 "label":  "445 days to 554 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  556,
                                 "maxDays":  996,
                                 "label":  "556 days to 996 days",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "above 2 years to 3 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  3650,
                                 "label":  "above 2 years to 10 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  800,
                                 "maxDays":  800,
                                 "label":  "400 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  888,
                                 "maxDays":  888,
                                 "label":  "444 days",
                                 "generalRate":  0.068,
                                 "seniorRate":  0.073
                             },
                             {
                                 "minDays":  997,
                                 "maxDays":  1095,
                                 "label":  "997 days to 3 years",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "above 3 years to 5 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  3650,
                                 "label":  "above 3 years to 10 years",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1110,
                                 "maxDays":  1110,
                                 "label":  "555 days",
                                 "generalRate":  0.0695,
                                 "seniorRate":  0.0745
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "above 5 years to 10 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  48.2,
        "strength_score":  82,
        "category_rank":  6
    },
    {
        "name":  "Indian Overseas Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  17.5,
        "gnpa_percent":  2.7,
        "rate_url":  "https://www.iob.bank.in/en/domestic-rates",
        "notes":  "Verified 7.20% p.a. for Senior Citizens on 444 Days callable retail scheme.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.iob.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0745,
        "general_rate":  0.0695,
        "nro_rate":  0.067,
        "nri_rate":  0.0695,
        "tenure":  "444 Days",
        "tenure_url":  "https://www.iob.bank.in/en/domestic-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  270,
                                 "maxDays":  364,
                                 "label":  "270 Days to \u003c 1 Year",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  729,
                                 "label":  "\u003e 1 Year to \u003c 2 Years",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 Years to \u003c 3 Years",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  888,
                                 "maxDays":  888,
                                 "label":  "444 Days",
                                 "generalRate":  0.0695,
                                 "seniorRate":  0.0745
                             }
                         ],
        "rate_hash":  "52419ee5a5a61f09",
        "rate_source":  "Official Bank Website",
        "selection_score":  46.4,
        "strength_score":  78,
        "category_rank":  7
    },
    {
        "name":  "Canara Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  17.19,
        "gnpa_percent":  1.57,
        "rate_url":  "https://www.canarabank.bank.in/pages/interest-rate-range-on-loans",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 444 Days scheme. CRISIL AAA PSU safety.",
        "penalty":  "1.00%",
        "penalty_url":  "https://canarabank.com/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0745,
        "general_rate":  0.0695,
        "nro_rate":  0.0675,
        "nri_rate":  0.071,
        "tenure":  "555 Days",
        "tenure_url":  "https://www.canarabank.bank.in/pages/interest-rate-range-on-loans",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 Days to 45 Days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.03
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 Days to 179 Days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  269,
                                 "label":  "180 Days to 269 Days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  270,
                                 "maxDays":  364,
                                 "label":  "270 Days to less than 1 Year",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 Days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  457,
                                 "maxDays":  729,
                                 "label":  "Above 1 Year 3 months to less than 2 Years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  555,
                                 "maxDays":  555,
                                 "label":  "555 Days",
                                 "generalRate":  0.0695,
                                 "seniorRate":  0.0745
                             }
                         ],
        "rate_hash":  "eef905a9da744bd8",
        "rate_source":  "Official Bank Website",
        "selection_score":  93.8,
        "strength_score":  87,
        "category_rank":  8
    },
    {
        "name":  "Bank of Baroda",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  16.3,
        "gnpa_percent":  1.89,
        "rate_url":  "https://bankofbaroda.bank.in/interest-rate-and-service-charges/deposits-interest-rates/fixed-deposits-callable-and-non-callable-upto-ten-crores",
        "notes":  "Verified 7.30% p.a. for Senior Citizens on 399 Days (bob Utsav). Top PSU with CRISIL AAA \u0026 16.3% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.bankofbaroda.in/terms-and-conditions",
        "conditions":  "IF premature closure for retail deposits \u003c ₹5L -\u003e 0.0% to 1.00% depending on tenure run; IF \u003e= ₹5L -\u003e 1.00% penalty; \u003c 7d no interest.",
        "senior_rate":  0.0745,
        "general_rate":  0.0695,
        "nro_rate":  0.0685,
        "nri_rate":  0.0685,
        "tenure":  "555 Days",
        "tenure_url":  "https://bankofbaroda.bank.in/interest-rate-and-service-charges/deposits-interest-rates/fixed-deposits-callable-and-non-callable-upto-ten-crores",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 days to 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  210,
                                 "label":  "181 days to 210 days",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  211,
                                 "maxDays":  270,
                                 "label":  "211 days to 270 days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  400,
                                 "label":  "Above 1 year to 400 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "Above 1 year to 2 year",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  730,
                                 "label":  "Above 400 days and upto 2 Years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 Days",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  555,
                                 "maxDays":  555,
                                 "label":  "555 Days",
                                 "generalRate":  0.0695,
                                 "seniorRate":  0.0745
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 Years and upto 3 Years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 Years and upto 5 Years",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 Years and upto 10 Years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.07
                             }
                         ],
        "rate_hash":  "2bfa2a18b55e912d",
        "rate_source":  "Official Bank Website",
        "selection_score":  50,
        "strength_score":  86,
        "_flaggedForReview":  "Blocked shrinking slab table (15 -\u003e 11 slabs)",
        "category_rank":  9
    },
    {
        "name":  "UCO Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  17,
        "gnpa_percent":  3.2,
        "rate_url":  "https://www.uco.bank.in/en/web/guest/fixed-deposit",
        "notes":  "Verified 7.15% p.a. for Senior Citizens on 444 Days callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.ucobank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0735,
        "general_rate":  0.0685,
        "nro_rate":  0.063,
        "nri_rate":  0.063,
        "tenure":  "535 days",
        "tenure_url":  "https://www.uco.bank.in/en/web/guest/fixed-deposit",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 days",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  534,
                                 "label":  "445 days to 534 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  535,
                                 "maxDays":  535,
                                 "label":  "535 days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  536,
                                 "maxDays":  730,
                                 "label":  "536 days to 2 years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  999,
                                 "label":  "Above 2 years - 999 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  809,
                                 "maxDays":  3650,
                                 "label":  "Above 1 year 443 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  1000,
                                 "maxDays":  1000,
                                 "label":  "1000 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1001,
                                 "maxDays":  1095,
                                 "label":  "1001 days to 3 years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 years - 5 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  1999,
                                 "label":  "Above 5 years - 1999 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  2000,
                                 "maxDays":  2000,
                                 "label":  "2000 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  2001,
                                 "maxDays":  2999,
                                 "label":  "2001 days to 2999 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  3000,
                                 "maxDays":  3000,
                                 "label":  "3000 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  3001,
                                 "maxDays":  3650,
                                 "label":  "Above 3000 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_hash":  "375f64cf7a288809",
        "rate_source":  "Official Bank Website",
        "selection_score":  52.5,
        "strength_score":  76,
        "_flaggedForReview":  "Blocked shrinking slab table (15 -\u003e 3 slabs)",
        "category_rank":  10
    }
];

const RBI_ALL_BANKS = [
    {
        "name":  "AU Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  18.54,
        "gnpa_percent":  2.1,
        "rate_url":  "https://www.au.bank.in/interest-rates",
        "notes":  "Verified 8.10% p.a. Senior Citizen (7.60% General) on 24m1d-30m deposits, effective 16 Dec 2026 on official au.bank.in.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.au.bank.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for period deposit remained with bank; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.081,
        "general_rate":  0.076,
        "nro_rate":  0.076,
        "nri_rate":  0.076,
        "tenure":  "24 Months 1 Day to 30 Months",
        "tenure_url":  "https://www.au.bank.in/interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 Days to 1 Month 15 Days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  91,
                                 "label":  "1 Month 16 Days to 3 Months",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  92,
                                 "maxDays":  180,
                                 "label":  "3 Months 1 Day to 6 Months",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  365,
                                 "label":  "6 Months 1 Day to 12 Months",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "12 Months 1 Day to 24 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  913,
                                 "label":  "24 Months 1 Day to 30 Months",
                                 "generalRate":  0.076,
                                 "seniorRate":  0.081
                             },
                             {
                                 "minDays":  914,
                                 "maxDays":  1095,
                                 "label":  "30 Months 1 Day to 36 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1369,
                                 "label":  "36 Months 1 Day to 45 Months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  1370,
                                 "maxDays":  3650,
                                 "label":  "45 Months 1 Day to 120 Months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             }
                         ],
        "rate_hash":  "de7755a28469a0ab",
        "rate_source":  "Official Bank Website",
        "selection_score":  48.9,
        "strength_score":  80,
        "category_rank":  9
    },
    {
        "name":  "Bank of Baroda",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  16.3,
        "gnpa_percent":  1.89,
        "rate_url":  "https://bankofbaroda.bank.in/interest-rate-and-service-charges/deposits-interest-rates/fixed-deposits-callable-and-non-callable-upto-ten-crores",
        "notes":  "Verified 7.30% p.a. for Senior Citizens on 399 Days (bob Utsav). Top PSU with CRISIL AAA \u0026 16.3% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.bankofbaroda.in/terms-and-conditions",
        "conditions":  "IF premature closure for retail deposits \u003c ₹5L -\u003e 0.0% to 1.00% depending on tenure run; IF \u003e= ₹5L -\u003e 1.00% penalty; \u003c 7d no interest.",
        "senior_rate":  0.0745,
        "general_rate":  0.0695,
        "nro_rate":  0.0685,
        "nri_rate":  0.0685,
        "tenure":  "555 Days",
        "tenure_url":  "https://bankofbaroda.bank.in/interest-rate-and-service-charges/deposits-interest-rates/fixed-deposits-callable-and-non-callable-upto-ten-crores",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 days to 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  210,
                                 "label":  "181 days to 210 days",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  211,
                                 "maxDays":  270,
                                 "label":  "211 days to 270 days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  400,
                                 "label":  "Above 1 year to 400 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "Above 1 year to 2 year",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  730,
                                 "label":  "Above 400 days and upto 2 Years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 Days",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  555,
                                 "maxDays":  555,
                                 "label":  "555 Days",
                                 "generalRate":  0.0695,
                                 "seniorRate":  0.0745
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 Years and upto 3 Years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 Years and upto 5 Years",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 Years and upto 10 Years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.07
                             }
                         ],
        "rate_hash":  "2bfa2a18b55e912d",
        "rate_source":  "Official Bank Website",
        "selection_score":  50,
        "strength_score":  86,
        "_flaggedForReview":  "Blocked shrinking slab table (15 -\u003e 11 slabs)",
        "category_rank":  9
    },
    {
        "name":  "Bank of India",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  16.6,
        "gnpa_percent":  4.4,
        "rate_url":  "https://www.bankofindia.bank.in/",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 400 Days (Star Dhan Vriddhi).",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.bankofindia.co.in/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on card rate for tenure run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.075,
        "general_rate":  0.07,
        "nro_rate":  0.0675,
        "nri_rate":  0.07,
        "tenure":  "700 Days",
        "tenure_url":  "https://www.bankofindia.bank.in/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 days to 45 days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.03
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 days to 179 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  269,
                                 "label":  "180 days to 269 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  270,
                                 "maxDays":  364,
                                 "label":  "270 days to less than 1 Year",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  1094,
                                 "label":  "Above 1 Year to less than 3 Years",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             },
                             {
                                 "minDays":  1000,
                                 "maxDays":  1000,
                                 "label":  "500 Days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1095,
                                 "label":  "3 Years",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1824,
                                 "label":  "Above 3 Years to less than 5 Years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  1400,
                                 "maxDays":  1400,
                                 "label":  "700 Days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 Years to 10 Years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0675
                             }
                         ],
        "rate_source":  "Picked from Aggregator (RateScan)",
        "aggregator_updated_at":  "2026-12-25",
        "selection_score":  46.5,
        "strength_score":  74,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  5
    },
    {
        "name":  "Bank of Maharashtra",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  17.3,
        "gnpa_percent":  1.8,
        "rate_url":  "https://bankofmaharashtra.bank.in/",
        "notes":  "Verified 7.10% p.a. for Senior Citizens on 333 Days scheme. Best-in-class 1.8% PSU GNPA \u0026 17.3% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://bankofmaharashtra.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0795,
        "general_rate":  0.0745,
        "nro_rate":  0.062,
        "nri_rate":  0.067,
        "tenure":  "Above 1 year to 2 years",
        "tenure_url":  "https://bankofmaharashtra.bank.in/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.026,
                                 "seniorRate":  0.031
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 days to 270 days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to 364 days",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "Above 1 year to 2 years",
                                 "generalRate":  0.0745,
                                 "seniorRate":  0.0795
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 years to 3 years",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  800,
                                 "maxDays":  800,
                                 "label":  "400 days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 years to 5 years",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 years",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             }
                         ],
        "rate_hash":  "bbb96e4b8e11bce5",
        "rate_source":  "Picked from Aggregator (RateScan)",
        "selection_score":  65.7,
        "strength_score":  79,
        "aggregator_updated_at":  "2026-12-23",
        "_slabsVerifiedThisRun":  true,
        "category_rank":  1
    },
    {
        "name":  "Canara Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  17.19,
        "gnpa_percent":  1.57,
        "rate_url":  "https://www.canarabank.bank.in/pages/interest-rate-range-on-loans",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 444 Days scheme. CRISIL AAA PSU safety.",
        "penalty":  "1.00%",
        "penalty_url":  "https://canarabank.com/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0745,
        "general_rate":  0.0695,
        "nro_rate":  0.0675,
        "nri_rate":  0.071,
        "tenure":  "555 Days",
        "tenure_url":  "https://www.canarabank.bank.in/pages/interest-rate-range-on-loans",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 Days to 45 Days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.03
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 Days to 179 Days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  269,
                                 "label":  "180 Days to 269 Days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  270,
                                 "maxDays":  364,
                                 "label":  "270 Days to less than 1 Year",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 Days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  457,
                                 "maxDays":  729,
                                 "label":  "Above 1 Year 3 months to less than 2 Years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  555,
                                 "maxDays":  555,
                                 "label":  "555 Days",
                                 "generalRate":  0.0695,
                                 "seniorRate":  0.0745
                             }
                         ],
        "rate_hash":  "eef905a9da744bd8",
        "rate_source":  "Official Bank Website",
        "selection_score":  93.8,
        "strength_score":  87,
        "category_rank":  8
    },
    {
        "name":  "Capital Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A+",
        "car_percent":  22.31,
        "gnpa_percent":  2.36,
        "rate_url":  "https://www.capital.bank.in/interest-rates/callable-domestic-term-deposit",
        "notes":  "Verified 7.60% p.a. for Senior Citizens on 400 Days deposits. High 25.5% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.capitalbank.co.in/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on card rate for period held; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.079,
        "general_rate":  0.074,
        "nro_rate":  0.071,
        "nri_rate":  0.071,
        "tenure":  "12 Months",
        "tenure_url":  "https://www.capital.bank.in/interest-rates/callable-domestic-term-deposit",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 Days to 45 Days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  89,
                                 "label":  "46 Days to 89 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  90,
                                 "maxDays":  179,
                                 "label":  "90 Days to 179 Days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  364,
                                 "label":  "180 Days to less than 1 Year",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "12 Months",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  3650,
                                 "label":  "1 Year to 10 Years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  600,
                                 "maxDays":  600,
                                 "label":  "600 Days",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  900,
                                 "maxDays":  900,
                                 "label":  "900 Days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             }
                         ],
        "rate_hash":  "4c5f5e9878d1c0f5",
        "rate_source":  "Official Bank Website",
        "selection_score":  31.5,
        "strength_score":  70,
        "category_rank":  10
    },
    {
        "name":  "Central Bank of India",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  16.1,
        "gnpa_percent":  4.6,
        "rate_url":  "https://centralbank.bank.in/en/domestic-term-deposit-interest-rate-per-annum",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 444 Days (Cent Amrit).",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.centralbankofindia.co.in/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty below card rate for period held; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0725,
        "general_rate":  0.0675,
        "nro_rate":  0.0675,
        "nri_rate":  0.071,
        "tenure":  "2 yr to less than 3 years",
        "tenure_url":  "https://centralbank.bank.in/en/domestic-term-deposit-interest-rate-per-annum",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  15,
                                 "maxDays":  30,
                                 "label":  "15 days to 30 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 days to 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  59,
                                 "label":  "46 days to 59 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  60,
                                 "maxDays":  90,
                                 "label":  "60 days to 90 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 days to 179 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  270,
                                 "label":  "180 days to 270 days",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to 364 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  729,
                                 "label":  "1 yr to less than 2 yrs",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 yr to less than 3 years",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 yr to less than 5 years",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             }
                         ],
        "rate_hash":  "3d493531e9532f19",
        "rate_source":  "Official Bank Website",
        "category_rank":  4,
        "selection_score":  79.9,
        "strength_score":  73
    },
    {
        "name":  "CSB Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  22.7,
        "gnpa_percent":  1.6,
        "rate_url":  "https://www.csb.bank.in/interest-rates",
        "notes":  "Verified 7.75% p.a. Senior Citizen retail rate (\u003c Rs 3 Cr) on 24m per csb.bank.in.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.csb.co.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on lower of card rate or contracted rate for period held; IF closed \u003c minimum tenor -\u003e no interest.",
        "senior_rate":  0.0775,
        "general_rate":  0.0725,
        "nro_rate":  0.075,
        "nri_rate":  0.071,
        "tenure":  "24 months",
        "tenure_url":  "https://www.csb.bank.in/interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "58ba12c9cfa3b5b2",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 days to less than 1 month",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  90,
                                 "label":  "1 month to less than 3 months",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "3 months to less than 6 months",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  273,
                                 "label":  "6 months to less than 9 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  274,
                                 "maxDays":  364,
                                 "label":  "9 months to less than 12 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  394,
                                 "label":  "12 months to less than 13 months",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  395,
                                 "maxDays":  395,
                                 "label":  "13 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  396,
                                 "maxDays":  547,
                                 "label":  "Above 13 months to less than 18 months",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 months",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  913,
                                 "label":  "Above 18 months to 30 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  730,
                                 "label":  "24 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  914,
                                 "maxDays":  3650,
                                 "label":  "Above 30 months to 120 months",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  83.3,
        "strength_score":  84,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  9
    },
    {
        "name":  "DCB Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  16.6,
        "gnpa_percent":  3.3,
        "rate_url":  "https://www.dcb.bank.in/rates/fixed-deposit-interest-rate",
        "notes":  "Verified 8.30% p.a. for Senior Citizens (60-70 yrs) and 8.00% General on 17 to 20 Months callable retail deposits.",
        "penalty":  "0.50%",
        "penalty_url":  "https://www.dcbbank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 0.50% penalty on lower of contracted rate vs rate applicable for period run; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.083,
        "general_rate":  0.08,
        "nro_rate":  0.08,
        "nri_rate":  0.08,
        "tenure":  "17 months to 20 months",
        "tenure_url":  "https://www.dcb.bank.in/rates/fixed-deposit-interest-rate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 days to 45 days",
                                 "generalRate":  0.0375,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 days to less than 6 months",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  303,
                                 "label":  "6 months to less than 10 months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  304,
                                 "maxDays":  364,
                                 "label":  "10 months to less than 12 months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  455,
                                 "label":  "12 months to less than 15 months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  456,
                                 "maxDays":  486,
                                 "label":  "15 months to less than 16 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  487,
                                 "maxDays":  516,
                                 "label":  "16 months to less than 17 months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  517,
                                 "maxDays":  608,
                                 "label":  "17 months to 20 months",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.083
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  759,
                                 "label":  "24 months to less than 25 months",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  760,
                                 "maxDays":  820,
                                 "label":  "25 months to less than 27 months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  821,
                                 "maxDays":  1033,
                                 "label":  "27 months to less than 34 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1034,
                                 "maxDays":  1064,
                                 "label":  "34 months to Less than 35 months",
                                 "generalRate":  0.0745,
                                 "seniorRate":  0.0795
                             },
                             {
                                 "minDays":  1065,
                                 "maxDays":  1124,
                                 "label":  "35 months to less than 37 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1125,
                                 "maxDays":  1156,
                                 "label":  "37 months to 38 months",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1855,
                                 "label":  "60 months to 61 months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  69.5,
        "strength_score":  76,
        "rate_hash":  "c1d0178b10cba48f",
        "_slabsVerifiedThisRun":  true,
        "category_rank":  1
    },
    {
        "name":  "Equitas Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  21.7,
        "gnpa_percent":  2.29,
        "rate_url":  "https://equitas.bank.in/personal-banking/save/fixed-deposits/fixed-deposit/",
        "notes":  "Verified w.e.f. 19 Dec 2026 PDF: 8.75% Senior / 8.25% General on 36m1d Maxima FD (8.40% Senior / 7.90% General on 888 Days). CRISIL AA \u0026 21.7% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.equitasbank.com/terms-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty below applicable card rate for tenure run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0875,
        "general_rate":  0.0825,
        "nro_rate":  0.0825,
        "nri_rate":  0.0825,
        "tenure":  "36 months 1 day (Maxima FD)",
        "tenure_url":  "https://equitas.bank.in/personal-banking/save/fixed-deposits/fixed-deposit/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  29,
                                 "label":  "15 days to 29 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  45,
                                 "label":  "30 days to 45 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  62,
                                 "label":  "46 days to 62 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  63,
                                 "maxDays":  90,
                                 "label":  "63 days to 90 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 days to 120 days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  180,
                                 "label":  "121 days to 180 days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  210,
                                 "label":  "181 days to 210 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  211,
                                 "maxDays":  270,
                                 "label":  "211 days to 270 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to 364 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  443,
                                 "label":  "1 year to 443 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 Days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  548,
                                 "label":  "445 Days to 18 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  730,
                                 "label":  "18 Months 1 day to 2 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  777,
                                 "maxDays":  777,
                                 "label":  "777 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  778,
                                 "maxDays":  887,
                                 "label":  "778 days to 887 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  888,
                                 "maxDays":  888,
                                 "label":  "888 days",
                                 "generalRate":  0.079,
                                 "seniorRate":  0.084
                             },
                             {
                                 "minDays":  889,
                                 "maxDays":  1095,
                                 "label":  "889 days to 3 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1095,
                                 "label":  "36 Months",
                                 "generalRate":  0.0775,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1096,
                                 "label":  "36 months 1 day (Maxima FD)",
                                 "generalRate":  0.0825,
                                 "seniorRate":  0.0875
                             }
                         ],
        "rate_hash":  "f9c0cfd1f877b480",
        "rate_source":  "Official Bank Website",
        "selection_score":  91.9,
        "strength_score":  82,
        "_flaggedForReview":  "Blocked downgrade of verified PDF peak (8.75% -\u003e 8.40%)",
        "category_rank":  2
    },
    {
        "name":  "ESAF Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A+",
        "car_percent":  22.4,
        "gnpa_percent":  6.5,
        "rate_url":  "https://www.esaf.bank.in/",
        "notes":  "Verified 8.25% p.a. for Senior Citizens on 2 Years to \u003c 3 Years callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.esafbank.com/terms-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on rate corresponding to period run; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.085,
        "general_rate":  0.08,
        "nro_rate":  0.08,
        "nri_rate":  0.0765,
        "tenure":  "800 days",
        "tenure_url":  "https://www.esaf.bank.in/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.0275,
                                 "seniorRate":  0.0325
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  59,
                                 "label":  "15 days to 59 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  60,
                                 "maxDays":  90,
                                 "label":  "60 days to 90 days",
                                 "generalRate":  0.0375,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  182,
                                 "label":  "91 days to 182 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  183,
                                 "maxDays":  365,
                                 "label":  "183 days to 1 year",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  500,
                                 "label":  "1 year to 500 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  502,
                                 "maxDays":  729,
                                 "label":  "502 days to less than 2 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  799,
                                 "label":  "2 years to 799 days",
                                 "generalRate":  0.0775,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  801,
                                 "maxDays":  1094,
                                 "label":  "801 days to less than 3 years",
                                 "generalRate":  0.0775,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  1002,
                                 "maxDays":  1002,
                                 "label":  "501 days",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to less than 5 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1600,
                                 "maxDays":  1600,
                                 "label":  "800 days",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 years to 10 years",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  67.2,
        "strength_score":  63,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  6
    },
    {
        "name":  "Federal Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  15.5,
        "gnpa_percent":  1.32,
        "rate_url":  "https://www.federal.bank.in/deposit-rate",
        "notes":  "Verified 7.75% p.a. for Senior Citizens on 400 Days deposits. CRISIL AA+ stability with 2.1% GNPA.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.federalbank.co.in/terms-and-conditions",
        "conditions":  "Up to and including 15 days -\u003e 0% penalty; Above 15 days -\u003e 1.00% penalty; Minimum tenor for earning interest is 7 days.",
        "senior_rate":  0.0775,
        "general_rate":  0.0715,
        "nro_rate":  0.0705,
        "nri_rate":  0.0715,
        "tenure":  "3 Years",
        "tenure_url":  "https://www.federal.bank.in/deposit-rate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "320c237a752bd902",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 days to 29 days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.036
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  45,
                                 "label":  "30 days to 45 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.0385
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.056
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.051,
                                 "seniorRate":  0.057
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 days to 270 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.066
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to less than 1 year",
                                 "generalRate":  0.0605,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  729,
                                 "label":  "Above 1 year to less than 2 years",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 Months",
                                 "generalRate":  0.0705,
                                 "seniorRate":  0.0765
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years to less than 3 years",
                                 "generalRate":  0.0695,
                                 "seniorRate":  0.0755
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1095,
                                 "label":  "3 Years",
                                 "generalRate":  0.0715,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  3650,
                                 "label":  "Above 3 years to 10 years",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0735
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "category_rank":  7,
        "selection_score":  67.8,
        "strength_score":  78
    },
    {
        "name":  "IDBI Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  22.3,
        "gnpa_percent":  3.7,
        "rate_url":  "https://www.idbi.bank.in/idbi-bank-suvidha-fixed-deposit.aspx",
        "notes":  "Verified 7.40% p.a. for Senior Citizens on 444 Days Utsav scheme. CRISIL AA+ \u0026 strong 22.3% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.idbibank.in/terms-and-conditions.asp",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on applicable rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.075,
        "general_rate":  0.07,
        "nro_rate":  0.065,
        "nri_rate":  0.071,
        "tenure":  "1100 Days",
        "tenure_url":  "https://www.idbi.bank.in/idbi-bank-suvidha-fixed-deposit.aspx",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  46,
                                 "maxDays":  60,
                                 "label":  "46 days to 60 days",
                                 "generalRate":  0.0435,
                                 "seniorRate":  0.0485
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  90,
                                 "label":  "61 days to 90 days",
                                 "generalRate":  0.046,
                                 "seniorRate":  0.051
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 6 months",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "6 months 1 day to 270 Days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to \u003c 1 year",
                                 "generalRate":  0.058,
                                 "seniorRate":  0.063
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.0645,
                                 "seniorRate":  0.0695
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "\u003e1 Year to 2 Years",
                                 "generalRate":  0.0655,
                                 "seniorRate":  0.0705
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1094,
                                 "label":  "\u003e 2 Years to \u003c3years",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  888,
                                 "maxDays":  888,
                                 "label":  "444 Days",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to \u003c5 years",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  1110,
                                 "maxDays":  1110,
                                 "label":  "555 Days",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1400,
                                 "maxDays":  1400,
                                 "label":  "700 Days",
                                 "generalRate":  0.068,
                                 "seniorRate":  0.073
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 years",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  2555,
                                 "label":  "\u003e5 years to 7 years",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  2200,
                                 "maxDays":  2200,
                                 "label":  "1100 Days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  2222,
                                 "maxDays":  2222,
                                 "label":  "1111 Days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2556,
                                 "maxDays":  3650,
                                 "label":  "\u003e7 years to 10 years",
                                 "generalRate":  0.059,
                                 "seniorRate":  0.064
                             }
                         ],
        "rate_hash":  "e27867da4a3e287b",
        "rate_source":  "Official Bank Website",
        "category_rank":  6,
        "selection_score":  68.9,
        "strength_score":  80
    },
    {
        "name":  "IDFC FIRST Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  16.3,
        "gnpa_percent":  1.9,
        "rate_url":  "https://www.idfcfirst.bank.in/personal-banking/deposits/fixed-deposit/fd-interest-rates?utm_source=website\u0026utm_medium=L1PersonalDeposits\u0026utm_campaign=FDIntRate",
        "notes":  "Verified 7.75% p.a. for Senior Citizens on 500 Days deposits. CRISIL AA+ rating and low 1.9% GNPA.",
        "penalty":  "1.00% (Waivable)",
        "penalty_url":  "https://www.idfcfirstbank.com/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for elapsed duration; waivable if reinvested into higher tenure; \u003c 7d no interest.",
        "senior_rate":  0.0775,
        "general_rate":  0.075,
        "nro_rate":  0.0725,
        "nri_rate":  0.0715,
        "tenure":  "500 days - 2 years",
        "tenure_url":  "https://www.idfcfirst.bank.in/personal-banking/deposits/fixed-deposit/fd-interest-rates?utm_source=website\u0026utm_medium=L1PersonalDeposits\u0026utm_campaign=FDIntRate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "fa779bb855a3683c",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 days - 29 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  45,
                                 "label":  "30 days - 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days - 90 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days - 180 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  364,
                                 "label":  "181 days - less than 1 Year",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  370,
                                 "label":  "1 year - 370 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  371,
                                 "maxDays":  499,
                                 "label":  "371 days - 499 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  500,
                                 "maxDays":  730,
                                 "label":  "500 days - 2 years",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.0775
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  55.6,
        "strength_score":  78,
        "category_rank":  8
    },
    {
        "name":  "Indian Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  16.5,
        "gnpa_percent":  3.5,
        "rate_url":  "https://indianbank.bank.in/en/deposit-rates",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 400 Days (Ind Super 400D). CRISIL AAA PSU stability.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.indianbank.in/terms-and-conditions",
        "conditions":  "IF closed \u003c 7 days -\u003e no interest; IF retained \u003e= 181 days (up to Rs. 5L) -\u003e no penalty; ELSE 1.00% penalty on card rate for period run.",
        "senior_rate":  0.075,
        "general_rate":  0.07,
        "nro_rate":  0.062,
        "nri_rate":  0.062,
        "tenure":  "444 days",
        "tenure_url":  "https://indianbank.bank.in/en/deposit-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "c33fdfb9256b6129",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 days to 29 days",
                                 "generalRate":  0.028,
                                 "seniorRate":  0.033
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  45,
                                 "label":  "30 days to 45 days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 days to 120 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  180,
                                 "label":  "121 days to 180 days",
                                 "generalRate":  0.0385,
                                 "seniorRate":  0.0435
                             },
                             {
                                 "minDays":  274,
                                 "maxDays":  332,
                                 "label":  "9 months to less than 333 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  333,
                                 "maxDays":  333,
                                 "label":  "333 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  334,
                                 "maxDays":  364,
                                 "label":  "334 days to less than 1 year",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  443,
                                 "label":  "above 1 year to less than 444 days",
                                 "generalRate":  0.062,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  499,
                                 "label":  "445 days to less than 500 days",
                                 "generalRate":  0.062,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  500,
                                 "maxDays":  500,
                                 "label":  "500 days",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  501,
                                 "maxDays":  729,
                                 "label":  "501 days to less than 2 years",
                                 "generalRate":  0.062,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years to less than 3 years",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to less than 5 years",
                                 "generalRate":  0.0605,
                                 "seniorRate":  0.0655
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 years to above 5 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  92.4,
        "strength_score":  83,
        "category_rank":  4
    },
    {
        "name":  "Indian Overseas Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  17.5,
        "gnpa_percent":  2.7,
        "rate_url":  "https://www.iob.bank.in/en/domestic-rates",
        "notes":  "Verified 7.20% p.a. for Senior Citizens on 444 Days callable retail scheme.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.iob.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0745,
        "general_rate":  0.0695,
        "nro_rate":  0.067,
        "nri_rate":  0.0695,
        "tenure":  "444 Days",
        "tenure_url":  "https://www.iob.bank.in/en/domestic-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  270,
                                 "maxDays":  364,
                                 "label":  "270 Days to \u003c 1 Year",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  729,
                                 "label":  "\u003e 1 Year to \u003c 2 Years",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 Years to \u003c 3 Years",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  888,
                                 "maxDays":  888,
                                 "label":  "444 Days",
                                 "generalRate":  0.0695,
                                 "seniorRate":  0.0745
                             }
                         ],
        "rate_hash":  "52419ee5a5a61f09",
        "rate_source":  "Official Bank Website",
        "selection_score":  46.4,
        "strength_score":  78,
        "category_rank":  7
    },
    {
        "name":  "Jana Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  19.3,
        "gnpa_percent":  2.9,
        "rate_url":  "https://www.jana.bank.in/deposits/regular-fixed-deposit/",
        "notes":  "Verified 8.25% p.a. for Senior Citizens on 365 Days deposits. CRISIL AA- with 19.3% CAR \u0026 healthy asset quality.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.janabank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty deducted from the rate applicable for elapsed period; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0875,
        "general_rate":  0.0825,
        "nro_rate":  0.081,
        "nri_rate":  0.0765,
        "tenure":  "366 days",
        "tenure_url":  "https://www.jana.bank.in/deposits/regular-fixed-deposit/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  60,
                                 "label":  "15 days to 60 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  364,
                                 "label":  "181 days to less than 1 year",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  226,
                                 "maxDays":  226,
                                 "label":  "46 days 180 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  366,
                                 "label":  "366 days",
                                 "generalRate":  0.0825,
                                 "seniorRate":  0.0875
                             },
                             {
                                 "minDays":  367,
                                 "maxDays":  1094,
                                 "label":  "Above 366 days to less than 3 years",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to less than 5 years",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 years and up to 10 years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             }
                         ],
        "rate_hash":  "9085b47570ca5a40",
        "rate_source":  "Official Bank Website",
        "selection_score":  90.6,
        "strength_score":  79,
        "category_rank":  1
    },
    {
        "name":  "Karur Vysya Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  16.7,
        "gnpa_percent":  1.3,
        "rate_url":  "https://www.kvb.bank.in/interest-rates/",
        "notes":  "Verified 7.75% p.a. for Senior Citizens on 444 Days scheme. Industry-leading low 1.3% GNPA \u0026 CRISIL AA+.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.kvb.bank.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.079,
        "general_rate":  0.074,
        "nro_rate":  0.0725,
        "nri_rate":  0.0715,
        "tenure":  "555 Days",
        "tenure_url":  "https://www.kvb.bank.in/interest-rates/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 Days to 30 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 Days to 45 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 Days to 120 Days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  180,
                                 "label":  "121 Days to 180 Days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 Days to 270 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 Days to less than 1 year",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  399,
                                 "label":  "Above 1 Year to up to 399 Days",
                                 "generalRate":  0.0655,
                                 "seniorRate":  0.0705
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  554,
                                 "label":  "401 Days up to 554 days",
                                 "generalRate":  0.0655,
                                 "seniorRate":  0.0705
                             },
                             {
                                 "minDays":  556,
                                 "maxDays":  730,
                                 "label":  "556 Days to 2 Years",
                                 "generalRate":  0.0655,
                                 "seniorRate":  0.0705
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 years up to 3 years",
                                 "generalRate":  0.068,
                                 "seniorRate":  0.073
                             },
                             {
                                 "minDays":  800,
                                 "maxDays":  800,
                                 "label":  "400 Days",
                                 "generalRate":  0.073,
                                 "seniorRate":  0.078
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 years up to 5 years",
                                 "generalRate":  0.068,
                                 "seniorRate":  0.073
                             },
                             {
                                 "minDays":  1110,
                                 "maxDays":  1110,
                                 "label":  "555 Days",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 years",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  79.8,
        "strength_score":  79,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  6
    },
    {
        "name":  "Kotak Mahindra Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  20.5,
        "gnpa_percent":  1.2,
        "rate_url":  "https://www.kotak.bank.in/en/personal-banking/deposits/fixed-deposit/fixed-deposit-interest-rate.html",
        "notes":  "Verified 7.40% p.a. for Senior Citizens on 390d to \u003c23m. CRISIL AAA safety, 20.5% CAR \u0026 1.5% GNPA.",
        "penalty":  "0.50% / 1.00%",
        "penalty_url":  "https://www.kotak.com/en/terms-conditions.html",
        "conditions":  "IF held \u003c= 180 days -\u003e 0.50% penalty; IF held \u003e 180 days -\u003e 1.00% penalty; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0775,
        "general_rate":  0.07,
        "nro_rate":  0.069,
        "nri_rate":  0.071,
        "tenure":  "2 years- less than 3 years",
        "tenure_url":  "https://www.kotak.bank.in/en/personal-banking/deposits/fixed-deposit/fixed-deposit-interest-rate.html",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "4039d16cd4c84989",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 Days to 30 Days",
                                 "generalRate":  0.0275,
                                 "seniorRate":  0.0325
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 Days to 45 Days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  92,
                                 "maxDays":  179,
                                 "label":  "92 Days - 179 Days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  180,
                                 "label":  "180 Days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 Days to 270 Days",
                                 "generalRate":  0.0565,
                                 "seniorRate":  0.0615
                             },
                             {
                                 "minDays":  182,
                                 "maxDays":  182,
                                 "label":  "91 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  363,
                                 "label":  "271 Days to 363 Days",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  455,
                                 "label":  "365 Days to less than 15 Months",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  456,
                                 "maxDays":  729,
                                 "label":  "15 Months to less than 2 years",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  728,
                                 "maxDays":  728,
                                 "label":  "364 Days",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years- less than 3 years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.0775
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "category_rank":  4,
        "selection_score":  74.9,
        "strength_score":  91
    },
    {
        "name":  "Punjab \u0026 Sind Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  17.1,
        "gnpa_percent":  4.2,
        "rate_url":  "https://punjabandsind.bank.in/content/interestforex",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 444 Days special tenure.",
        "penalty":  "1.00%",
        "penalty_url":  "https://punjabandsindbank.co.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate for elapsed duration; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.076,
        "general_rate":  0.071,
        "nro_rate":  0.0675,
        "nri_rate":  0.071,
        "tenure":  "400 days",
        "tenure_url":  "https://punjabandsind.bank.in/content/interestforex",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.0485,
                                 "seniorRate":  0.0535
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 days to 45 days",
                                 "generalRate":  0.0285,
                                 "seniorRate":  0.0285
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 days to 45 days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  60,
                                 "label":  "46 days to 60 days",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  150,
                                 "label":  "46 days to 150 days",
                                 "generalRate":  0.0335,
                                 "seniorRate":  0.0335
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  90,
                                 "label":  "61 days to 90 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  151,
                                 "maxDays":  179,
                                 "label":  "151 days to 179 days",
                                 "generalRate":  0.0485,
                                 "seniorRate":  0.0485
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  364,
                                 "label":  "180 days to 364 days",
                                 "generalRate":  0.0485,
                                 "seniorRate":  0.0535
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  367,
                                 "maxDays":  399,
                                 "label":  "367 days to 399 days",
                                 "generalRate":  0.056,
                                 "seniorRate":  0.061
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  499,
                                 "label":  "401 days to 499 days",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  501,
                                 "maxDays":  665,
                                 "label":  "501 days to 665 days",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  669,
                                 "maxDays":  669,
                                 "label":  "22 months",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  670,
                                 "maxDays":  729,
                                 "label":  "above 22 months to less than 2 years",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years to less than 3 years",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "above 2 years to 3 years",
                                 "generalRate":  0.061,
                                 "seniorRate":  0.066
                             },
                             {
                                 "minDays":  732,
                                 "maxDays":  732,
                                 "label":  "366 days",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  800,
                                 "maxDays":  800,
                                 "label":  "400 days",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  1000,
                                 "maxDays":  1000,
                                 "label":  "500 days",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1338,
                                 "label":  "3 years to 44 months",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "above 3 years to 5 years",
                                 "generalRate":  0.058,
                                 "seniorRate":  0.063
                             },
                             {
                                 "minDays":  1332,
                                 "maxDays":  1332,
                                 "label":  "666 days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  1338,
                                 "maxDays":  1338,
                                 "label":  "44 months",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  1339,
                                 "maxDays":  1824,
                                 "label":  "above 44 months to less than 5 years",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 years",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  2008,
                                 "label":  "above 5 years to 66 months",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "above 5 years to 10 years",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  2008,
                                 "maxDays":  2008,
                                 "label":  "66 months",
                                 "generalRate":  0.0595,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  2009,
                                 "maxDays":  3650,
                                 "label":  "above 66 months to 10 years",
                                 "generalRate":  0.0585,
                                 "seniorRate":  0.0635
                             }
                         ],
        "rate_hash":  "b678f5fa14a448ed",
        "rate_source":  "Official Bank Website",
        "selection_score":  86.5,
        "strength_score":  75,
        "category_rank":  2
    },
    {
        "name":  "Punjab National Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  17.74,
        "gnpa_percent":  2.55,
        "rate_url":  "https://pnb.bank.in/Interest-Rates-Deposit.html",
        "notes":  "Verified 7.30% p.a. for Senior Citizens on 400 Days scheme. Sovereign PSU backing \u0026 CRISIL AAA rating.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.pnbindia.in/terms-conditions.html",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty below card rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.075,
        "general_rate":  0.07,
        "nro_rate":  0.066,
        "nri_rate":  0.07,
        "tenure":  "680 Days",
        "tenure_url":  "https://pnb.bank.in/Interest-Rates-Deposit.html",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 Days to 14 Days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 Days to 45 Days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 Days to 179 Days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  270,
                                 "label":  "180 Days to 270 Days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  302,
                                 "label":  "271 Days to 302 Days",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  303,
                                 "maxDays":  303,
                                 "label":  "303 Days",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  443,
                                 "label":  "\u003e1 Year to 443 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 Days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  679,
                                 "label":  "445 Days to 679 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  680,
                                 "maxDays":  680,
                                 "label":  "680 Days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  681,
                                 "maxDays":  730,
                                 "label":  "681 Days to 2 years",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1203,
                                 "label":  "\u003e3 Years to 1203 Days",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  1204,
                                 "maxDays":  1204,
                                 "label":  "1204 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1205,
                                 "maxDays":  1825,
                                 "label":  "1205 Days to 5 Years",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0685
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "\u003e5 Years to 10 Years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.066
                             }
                         ],
        "rate_hash":  "61a5991526739a02",
        "rate_source":  "Official Bank Website",
        "selection_score":  51.9,
        "strength_score":  86,
        "category_rank":  3
    },
    {
        "name":  "RBL Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  16.2,
        "gnpa_percent":  2.9,
        "rate_url":  "https://www.rbl.bank.in/interest-rates",
        "notes":  "Verified 8.10% p.a. for Senior Citizens on 500 Days deposits with 0% senior premature penalty.",
        "penalty":  "0% (Sr. Citizen)",
        "penalty_url":  "https://www.rblbank.com/personal-banking/terms-and-conditions",
        "conditions":  "IF Senior Citizen (60+ yrs) -\u003e 0.0% premature withdrawal penalty; IF general depositor -\u003e 1.00% penalty; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.079,
        "general_rate":  0.074,
        "nro_rate":  0.072,
        "nri_rate":  0.074,
        "tenure":  "18 months to 36 months",
        "tenure_url":  "https://www.rbl.bank.in/interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  180,
                                 "maxDays":  213,
                                 "label":  "6 months to 7 months",
                                 "generalRate":  0.057,
                                 "seniorRate":  0.062
                             },
                             {
                                 "minDays":  243,
                                 "maxDays":  335,
                                 "label":  "8 months to 11 months",
                                 "generalRate":  0.0605,
                                 "seniorRate":  0.0655
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  517,
                                 "label":  "12 months to 17 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  1095,
                                 "label":  "18 months to 36 months",
                                 "generalRate":  0.074,
                                 "seniorRate":  0.079
                             },
                             {
                                 "minDays":  1125,
                                 "maxDays":  1795,
                                 "label":  "37 months to 59 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "60 months to 120 months",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             }
                         ],
        "rate_hash":  "fc08be90ba3ce07c",
        "rate_source":  "Official Bank Website",
        "selection_score":  55.4,
        "strength_score":  76,
        "category_rank":  5
    },
    {
        "name":  "Shivalik Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A",
        "car_percent":  19.5,
        "gnpa_percent":  2.4,
        "rate_url":  "https://shivalik.bank.in/interest-rate",
        "notes":  "Verified 8.00% p.a. for Senior Citizens on 24–36 Months callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://shivalikbank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty below card rate for period held; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0825,
        "general_rate":  0.08,
        "nro_rate":  0.075,
        "nri_rate":  0.074,
        "tenure":  "23 months 1 day to 27 months",
        "tenure_url":  "https://shivalik.bank.in/interest-rate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  29,
                                 "label":  "15 days to 29 days",
                                 "generalRate":  0.0375,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  90,
                                 "label":  "30 days to 90 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  273,
                                 "label":  "6 months to less than 9 months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  274,
                                 "maxDays":  365,
                                 "label":  "9 months to 12 months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  547,
                                 "label":  "12 months 1 day to less than 18 months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  700,
                                 "label":  "18 months to 23 months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  701,
                                 "maxDays":  821,
                                 "label":  "23 months 1 day to 27 months",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  822,
                                 "maxDays":  1095,
                                 "label":  "27 months 1 day to 36 months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "36 months 1 day to 60 months",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "60 months 1 day to 120 months",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_hash":  "74f8bc4dc7aeb3ba",
        "rate_source":  "Official Bank Website",
        "selection_score":  60.9,
        "strength_score":  67,
        "category_rank":  7
    },
    {
        "name":  "South Indian Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  18.1,
        "gnpa_percent":  4.4,
        "rate_url":  "https://www.southindianbank.bank.in/",
        "notes":  "Verified 7.40% p.a. for Senior Citizens on 400 Days special tenure.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.southindianbank.com/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on applicable tenure rate; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.08,
        "general_rate":  0.08,
        "nro_rate":  0.068,
        "nri_rate":  0.071,
        "tenure":  "1 year",
        "tenure_url":  "https://www.southindianbank.bank.in/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "945e0ed0abab446d",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.029,
                                 "seniorRate":  0.034
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  90,
                                 "label":  "31 days to 90 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  90,
                                 "label":  "61 Days to 90 Days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  99,
                                 "label":  "91 days to 99 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  100,
                                 "maxDays":  180,
                                 "label":  "100 daysto 180 days",
                                 "generalRate":  0.048,
                                 "seniorRate":  0.053
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 days to 270 days",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to 364 days",
                                 "generalRate":  0.0775,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  390,
                                 "label":  "366 days to 390 Days",
                                 "generalRate":  0.076,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  399,
                                 "label":  "Above 1 year to 399 days",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  400,
                                 "maxDays":  400,
                                 "label":  "400 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  547,
                                 "label":  "401 days to less than 18 months",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 months",
                                 "generalRate":  0.072,
                                 "seniorRate":  0.077
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  912,
                                 "label":  "Above 18 months to less than 30 months",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  913,
                                 "maxDays":  913,
                                 "label":  "30 months",
                                 "generalRate":  0.068,
                                 "seniorRate":  0.073
                             },
                             {
                                 "minDays":  914,
                                 "maxDays":  1824,
                                 "label":  "Above 30 months to less than 5 years",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 Years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  2007,
                                 "label":  "5 years to less than 66 months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  63.9,
        "strength_score":  75,
        "category_rank":  2
    },
    {
        "name":  "Suryoday Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A+",
        "car_percent":  26.8,
        "gnpa_percent":  3,
        "rate_url":  "https://suryoday.bank.in/rate-of-interest/",
        "notes":  "Verified 8.50% p.a. for Senior Citizens on 2 Years 1 Day to 3 Years retail deposits. High 26.8% CAR cushion.",
        "penalty":  "1.00%",
        "penalty_url":  "https://suryoday.bank.in/rate-of-interest/",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on rate corresponding to period deposit remained with bank; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.085,
        "general_rate":  0.0825,
        "nro_rate":  0.0825,
        "nri_rate":  0.079,
        "tenure":  "5 Years",
        "tenure_url":  "https://suryoday.bank.in/rate-of-interest/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 Days to 14 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.0415
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 Days to 45 Days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.044
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.0465
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 Days to 6 Months",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.0515
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  274,
                                 "label":  "Above 6 Month 1 Day to 9 Months",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.0565
                             },
                             {
                                 "minDays":  182,
                                 "maxDays":  182,
                                 "label":  "6 Month 1 Day",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  275,
                                 "maxDays":  364,
                                 "label":  "Above 9 Months to less than 1 Year",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.0615
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 Year",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "Above 1 Year to 2 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 Months",
                                 "generalRate":  0.078,
                                 "seniorRate":  0.0795
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 Years to 3 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  913,
                                 "maxDays":  913,
                                 "label":  "30 Months",
                                 "generalRate":  0.081,
                                 "seniorRate":  0.0825
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1824,
                                 "label":  "Above 3 Years to less than 5 Years",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 Years",
                                 "generalRate":  0.0825,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 Years to 10 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.074
                             }
                         ],
        "rate_source":  "Picked from Aggregator (RateScan)",
        "selection_score":  79.8,
        "strength_score":  73,
        "aggregator_updated_at":  "2026-12-25",
        "_slabsVerifiedThisRun":  true,
        "category_rank":  4
    },
    {
        "name":  "Ujjivan Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  20.69,
        "gnpa_percent":  2.1,
        "rate_url":  "https://www.ujjivansfb.bank.in/interest-rates",
        "notes":  "Verified 8.70% p.a. for Senior Citizens (60+ yrs) with +0.50% spread over general rate (8.20%), effective 11 Dec 2026. Strong 23.4% CAR \u0026 CRISIL AA rating.",
        "penalty":  "0% (Held \u003e 6m)",
        "penalty_url":  "https://www.ujjivansfb.bank.in/service-charges-fees",
        "conditions":  "IF deposit held \u003e 6 months -\u003e 0.0% premature penalty; IF closed \u003c= 6 months -\u003e 1.00% penalty on applicable/contractual rate; NRE closed \u003c 1 year -\u003e no interest.",
        "senior_rate":  0.087,
        "general_rate":  0.082,
        "nro_rate":  0.082,
        "nri_rate":  0.082,
        "tenure":  "3 Year 1 Day - 3 year 6 months",
        "tenure_url":  "https://www.ujjivansfb.bank.in/interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "rate_hash":  "594d7be83fac54f1",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 days to 29 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  89,
                                 "label":  "30 days to 89 days",
                                 "generalRate":  0.0415,
                                 "seniorRate":  0.0465
                             },
                             {
                                 "minDays":  90,
                                 "maxDays":  179,
                                 "label":  "90 days to 179 days",
                                 "generalRate":  0.0465,
                                 "seniorRate":  0.0515
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  180,
                                 "label":  "180 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  364,
                                 "label":  "6 months to \u003c 1 year",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  729,
                                 "label":  "1 Year to \u003c 2 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  730,
                                 "label":  "2 Years",
                                 "generalRate":  0.0755,
                                 "seniorRate":  0.0805
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "2 Year 1 day - 3 Year",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1275,
                                 "label":  "3 Year 1 Day - 3 year 6 months",
                                 "generalRate":  0.082,
                                 "seniorRate":  0.087
                             },
                             {
                                 "minDays":  1276,
                                 "maxDays":  1825,
                                 "label":  "\u003e3 Year 6 months- 5 Years",
                                 "generalRate":  0.072,
                                 "seniorRate":  0.077
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  88.2,
        "strength_score":  81,
        "category_rank":  3
    },
    {
        "name":  "Union Bank of India",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  17,
        "gnpa_percent":  4.4,
        "rate_url":  "https://www.unionbankofindia.bank.in/en/home?aspxerrorpath=/english/interest-rates.aspx",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 399 Days deposits. CRISIL AAA PSU safety.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.unionbankofindia.co.in/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty below card rate for period held; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0745,
        "general_rate":  0.0695,
        "nro_rate":  0.0675,
        "nri_rate":  0.0695,
        "tenure":  "555 days",
        "tenure_url":  "https://www.unionbankofindia.bank.in/en/home?aspxerrorpath=/english/interest-rates.aspx",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "846ce0640066c2b4",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.027,
                                 "seniorRate":  0.032
                             },
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  30,
                                 "label":  "15 days to 30 days",
                                 "generalRate":  0.028,
                                 "seniorRate":  0.033
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 days to 45 days",
                                 "generalRate":  0.031,
                                 "seniorRate":  0.036
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  90,
                                 "label":  "31 days to 90 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 days to 120 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  180,
                                 "label":  "121 days to 180 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 days to 270 days",
                                 "generalRate":  0.057,
                                 "seniorRate":  0.062
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to 364 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  399,
                                 "label":  "1 year to 399 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  730,
                                 "label":  "above 1 year to 2 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  401,
                                 "maxDays":  443,
                                 "label":  "401 days to 443 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  554,
                                 "label":  "445 days to 554 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  556,
                                 "maxDays":  996,
                                 "label":  "556 days to 996 days",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "above 2 years to 3 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  3650,
                                 "label":  "above 2 years to 10 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  800,
                                 "maxDays":  800,
                                 "label":  "400 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  888,
                                 "maxDays":  888,
                                 "label":  "444 days",
                                 "generalRate":  0.068,
                                 "seniorRate":  0.073
                             },
                             {
                                 "minDays":  997,
                                 "maxDays":  1095,
                                 "label":  "997 days to 3 years",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "above 3 years to 5 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  3650,
                                 "label":  "above 3 years to 10 years",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1110,
                                 "maxDays":  1110,
                                 "label":  "555 days",
                                 "generalRate":  0.0695,
                                 "seniorRate":  0.0745
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "above 5 years to 10 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  48.2,
        "strength_score":  82,
        "category_rank":  6
    },
    {
        "name":  "Unity Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A+",
        "car_percent":  30.2,
        "gnpa_percent":  4.5,
        "rate_url":  "https://unity.bank.in/personal-banking/deposits/fixed-deposit",
        "notes":  "Verified 8.50% p.a. for Senior Citizens on 501-day and 1001-day deposits. Very high 30.2% Capital Adequacy Ratio.",
        "penalty":  "1.00%",
        "penalty_url":  "https://theunitybank.com/terms-and-conditions.html",
        "conditions":  "IF premature closure -\u003e interest paid at 1.00% below card rate for period held; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.085,
        "general_rate":  0.08,
        "nro_rate":  0.08,
        "nri_rate":  0.079,
        "tenure":  "501 Days",
        "tenure_url":  "https://unity.bank.in/personal-banking/deposits/fixed-deposit",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 Days to 45 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  60,
                                 "label":  "46 Days to 60 Days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  164,
                                 "label":  "61 Days to 164 Days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  165,
                                 "maxDays":  180,
                                 "label":  "165 Days - 6 Months",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  364,
                                 "label":  "\u003e 6 Months to 364 Days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "12 Months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  500,
                                 "label":  "\u003e12 Months 1 Day - 500 Days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  502,
                                 "maxDays":  700,
                                 "label":  "502 Days to 700 Days",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  702,
                                 "maxDays":  1825,
                                 "label":  "702 Days to 60 Months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1002,
                                 "maxDays":  1002,
                                 "label":  "501 Days",
                                 "generalRate":  0.08,
                                 "seniorRate":  0.085
                             },
                             {
                                 "minDays":  1402,
                                 "maxDays":  1402,
                                 "label":  "701 Days",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "\u003e60 Months- 120 Months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_hash":  "01f56b53a847ab5a",
        "rate_source":  "Official Bank Website",
        "selection_score":  71.2,
        "strength_score":  72,
        "_flaggedForReview":  "Quarantined senior_rate drop \u003e= 0.15% (8.50% -\u003e 7.50%)",
        "category_rank":  5
    },
    {
        "name":  "Utkarsh Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  21.5,
        "gnpa_percent":  3.9,
        "rate_url":  "https://www.utkarsh.bank.in/blogs/fixed-deposit-interest-rates-in-india---what-to-expect-in-2025",
        "notes":  "Verified 8.50% p.a. for Senior Citizens on 666 Days and 1000 Days deposits. CRISIL AA- rated with 21.5% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.utkarsh.bank/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty deducted from the card rate applicable for period run; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.0815,
        "general_rate":  0.0765,
        "nro_rate":  0.0765,
        "nri_rate":  0.0765,
        "tenure":  "2 Years to 3 Years",
        "tenure_url":  "https://www.utkarsh.bank.in/blogs/fixed-deposit-interest-rates-in-india---what-to-expect-in-2025",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "ec46789869edf5c2",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 Days to 45 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 Days to 180 Days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  370,
                                 "label":  "181 Days to 370 Days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  371,
                                 "maxDays":  729,
                                 "label":  "371 Days to less than 2 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1095,
                                 "label":  "2 Years to 3 Years",
                                 "generalRate":  0.0765,
                                 "seniorRate":  0.0815
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1459,
                                 "label":  "Above 3 Years to less than 4 Years",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  1460,
                                 "maxDays":  1825,
                                 "label":  "4 Years to 5 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 Years to 10 Years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  51.7,
        "strength_score":  79,
        "category_rank":  8
    },
    {
        "name":  "YES Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  16.5,
        "gnpa_percent":  1.6,
        "rate_url":  "https://www.yes.bank.in/personal-banking/fixed-deposit/fd-interest-rates",
        "notes":  "Verified 8.00% p.a. for Senior Citizens on 18m to \u003c24m. Low 1.6% GNPA \u0026 0% senior exit penalty \u003e= 16 May 2022.",
        "penalty":  "0% (Sr. Citizen)",
        "penalty_url":  "https://www.yesbank.in/terms-and-conditions",
        "conditions":  "IF Senior Citizen FD booked on or after 16 May 2022 -\u003e 0.0% penalty; IF booked prior or non-senior -\u003e 0.50% (\u003c 182d) or 1.00% (\u003e= 182d) penalty; \u003c 7d no interest.",
        "senior_rate":  0.08,
        "general_rate":  0.075,
        "nro_rate":  0.075,
        "nri_rate":  0.074,
        "tenure":  "18 months 1 day to \u003c 36 months",
        "tenure_url":  "https://www.yes.bank.in/personal-banking/fixed-deposit/fd-interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 days to 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  335,
                                 "label":  "181 days to 335 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  336,
                                 "maxDays":  364,
                                 "label":  "336 days to \u003c 12 months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "12 months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  548,
                                 "label":  "12 months 1 day to 18 months",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  1094,
                                 "label":  "18 months 1 day to \u003c 36 months",
                                 "generalRate":  0.075,
                                 "seniorRate":  0.08
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "36 months to \u003c 60 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  90.1,
        "strength_score":  78,
        "_slabsVerifiedThisRun":  true,
        "category_rank":  3
    },
    {
        "name":  "Axis Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  16.6,
        "gnpa_percent":  1.28,
        "rate_url":  "https://www.axis.bank.in/deposits/fixed-deposits/fd-interest-rates",
        "notes":  "Verified 7.65% p.a. Senior Citizen retail rate (\u003c Rs 3 Cr) w.e.f. 12 Dec 2026 per axis.bank.in.",
        "penalty":  "1.00% (Waivable)",
        "penalty_url":  "https://www.axisbank.com/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty; full waiver IF reinvested into higher tenure \u003e= original remaining; \u003c 7d no interest.",
        "senior_rate":  0.0765,
        "general_rate":  0.0715,
        "nro_rate":  0.0645,
        "nri_rate":  0.071,
        "tenure":  "2 years to \u003c 3 years",
        "tenure_url":  "https://www.axis.bank.in/deposits/fixed-deposits/fd-interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "label":  "7 days to 14 days",
                                 "maxDays":  14,
                                 "seniorRate":  0.0375,
                                 "minDays":  7,
                                 "generalRate":  0.03
                             },
                             {
                                 "label":  "15 days to 29 days",
                                 "maxDays":  29,
                                 "seniorRate":  0.0375,
                                 "minDays":  15,
                                 "generalRate":  0.03
                             },
                             {
                                 "label":  "30 days to 45 days",
                                 "maxDays":  45,
                                 "seniorRate":  0.04,
                                 "minDays":  30,
                                 "generalRate":  0.035
                             },
                             {
                                 "label":  "46 days to 60 days",
                                 "maxDays":  60,
                                 "seniorRate":  0.0475,
                                 "minDays":  46,
                                 "generalRate":  0.0425
                             },
                             {
                                 "label":  "61 days to 87 days",
                                 "maxDays":  87,
                                 "seniorRate":  0.055,
                                 "minDays":  61,
                                 "generalRate":  0.0475
                             },
                             {
                                 "label":  "88 days to \u003c 6 months",
                                 "maxDays":  179,
                                 "seniorRate":  0.0575,
                                 "minDays":  88,
                                 "generalRate":  0.05
                             },
                             {
                                 "label":  "6 months to \u003c 9 months",
                                 "maxDays":  272,
                                 "seniorRate":  0.0625,
                                 "minDays":  180,
                                 "generalRate":  0.0575
                             },
                             {
                                 "label":  "9 months to 11m 21d",
                                 "maxDays":  356,
                                 "seniorRate":  0.065,
                                 "minDays":  273,
                                 "generalRate":  0.06
                             },
                             {
                                 "label":  "11m 22d to \u003c 15 months",
                                 "maxDays":  455,
                                 "seniorRate":  0.0715,
                                 "minDays":  357,
                                 "generalRate":  0.0665
                             },
                             {
                                 "label":  "15 months to \u003c 18 months",
                                 "maxDays":  547,
                                 "seniorRate":  0.0725,
                                 "minDays":  456,
                                 "generalRate":  0.0675
                             },
                             {
                                 "label":  "18 months to \u003c 2 years",
                                 "maxDays":  729,
                                 "seniorRate":  0.075,
                                 "minDays":  548,
                                 "generalRate":  0.07
                             },
                             {
                                 "label":  "2 years to \u003c 3 years",
                                 "maxDays":  1094,
                                 "seniorRate":  0.0765,
                                 "minDays":  730,
                                 "generalRate":  0.0715
                             },
                             {
                                 "label":  "3 years to \u003c 5 years",
                                 "maxDays":  1824,
                                 "seniorRate":  0.0765,
                                 "minDays":  1095,
                                 "generalRate":  0.0715
                             },
                             {
                                 "label":  "5 years to 10 years",
                                 "maxDays":  3650,
                                 "seniorRate":  0.0765,
                                 "minDays":  1825,
                                 "generalRate":  0.07
                             }
                         ],
        "rate_hash":  "097a9aa5fa6e5909",
        "rate_source":  "Official Bank Website"
    },
    {
        "name":  "Bandhan Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  15.6,
        "gnpa_percent":  4.7,
        "rate_url":  "https://bandhan.bank.in/rates-charges",
        "notes":  "Verified 8.00% p.a. for Senior Citizens on 500 Days deposits (+0.75% senior spread over 7.25% general rate).",
        "penalty":  "1.00%",
        "penalty_url":  "https://bandhanbank.com/terms-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on card rate applicable for period run; IF closed \u003c 7 days -\u003e no interest paid.",
        "senior_rate":  0.0795,
        "general_rate":  0.0745,
        "nro_rate":  0.0695,
        "nri_rate":  0.0695,
        "tenure":  "2 years to less than 3 years",
        "tenure_url":  "https://bandhan.bank.in/rates-charges",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "3fb29c0781c7e542",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  15,
                                 "label":  "7 days to 15 days",
                                 "generalRate":  0.03,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.0295,
                                 "seniorRate":  0.037
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  60,
                                 "label":  "31 days to less than 2 months",
                                 "generalRate":  0.0345,
                                 "seniorRate":  0.042
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  364,
                                 "label":  "2 months to less than 1 year",
                                 "generalRate":  0.042,
                                 "seniorRate":  0.0495
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  729,
                                 "label":  "1 year to less than 2 years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  395,
                                 "maxDays":  1824,
                                 "label":  "13 months to less than 5 years",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years to less than 3 years",
                                 "generalRate":  0.0745,
                                 "seniorRate":  0.0795
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to less than 5 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 years to 10 years",
                                 "generalRate":  0.044,
                                 "seniorRate":  0.049
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  68.4,
        "strength_score":  69,
        "_flaggedForReview":  "Quarantined senior_rate drop \u003e= 0.15% (7.95% -\u003e 7.45%)",
        "category_rank":  4
    },
    {
        "name":  "City Union Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  23.6,
        "gnpa_percent":  3.5,
        "rate_url":  "https://www.cityunionbank.bank.in/deposit-interest-rate",
        "notes":  "Verified 7.75% p.a. for Senior Citizens on 400 Days deposits. Well-capitalized with 23.6% CAR.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.cityunionbank.com/terms-and-conditions",
        "conditions":  "1% penalty charged on the applicable rate of interest for the period from the date of deposit till the date of pre-closure or on original contracted rate, whichever yields lower ROI.",
        "senior_rate":  0.076,
        "general_rate":  0.0735,
        "nro_rate":  0.073,
        "nri_rate":  0.073,
        "tenure":  "555 days",
        "tenure_url":  "https://www.cityunionbank.bank.in/deposit-interest-rate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "6196d5f281586bea",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  15,
                                 "maxDays":  45,
                                 "label":  "15 days to 45 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  332,
                                 "label":  "181 days to 332 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  334,
                                 "maxDays":  364,
                                 "label":  "334 days to 364 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0645
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  443,
                                 "label":  "365 days to 443 days",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.0695
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  554,
                                 "label":  "445 days to 554 days",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.0695
                             },
                             {
                                 "minDays":  556,
                                 "maxDays":  1095,
                                 "label":  "556 days to 3 years",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  666,
                                 "maxDays":  666,
                                 "label":  "333 days",
                                 "generalRate":  0.0705,
                                 "seniorRate":  0.0755
                             },
                             {
                                 "minDays":  888,
                                 "maxDays":  888,
                                 "label":  "444 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  1110,
                                 "maxDays":  1110,
                                 "label":  "555 days",
                                 "generalRate":  0.0735,
                                 "seniorRate":  0.076
                             }
                         ],
        "rate_source":  "Picked from Aggregator (RateScan)",
        "aggregator_updated_at":  "2026-12-25",
        "_slabsVerifiedThisRun":  true
    },
    {
        "name":  "Dhanlaxmi Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A",
        "car_percent":  13.8,
        "gnpa_percent":  3.8,
        "rate_url":  "https://www.dhan.bank.in/interest-rates/",
        "notes":  "Verified 7.50% p.a. for Senior Citizens on 555 Days callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.dhanbank.com/terms-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on applicable rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0775,
        "general_rate":  0.0725,
        "nro_rate":  0.0725,
        "nri_rate":  0.071,
        "tenure":  "1111 days",
        "tenure_url":  "https://www.dhan.bank.in/interest-rates/",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 Days to 45 Days",
                                 "generalRate":  0.04,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 Days to 90 Days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 Days to 179 Days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  364,
                                 "label":  "180 Days to less than 1 Year",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  740,
                                 "maxDays":  740,
                                 "label":  "370 Days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  1332,
                                 "maxDays":  1332,
                                 "label":  "666 Days",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  2222,
                                 "maxDays":  2222,
                                 "label":  "1111 days",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             }
                         ],
        "rate_hash":  "ac5b934ee2a83b2d",
        "rate_source":  "Official Bank Website",
        "category_rank":  10
    },
    {
        "name":  "HDFC Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  18.8,
        "gnpa_percent":  1.15,
        "rate_url":  "https://www.hdfc.bank.in/fixed-deposit/fd-interest-rate",
        "notes":  "Verified 7.40% p.a. for Senior Citizens on 18m to \u003c21m. Highest institutional CRISIL AAA safety \u0026 1.3% GNPA.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.hdfc.bank.in/fixed-deposit/fd-interest-rate",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on lower of card rate vs contracted rate; IF matured -\u003e 0.0% penalty; \u003c 7d no interest.",
        "senior_rate":  0.077,
        "general_rate":  0.0675,
        "nro_rate":  0.066,
        "nri_rate":  0.0675,
        "tenure":  "1 Year to \u003c 15 months",
        "tenure_url":  "https://www.hdfc.bank.in/fixed-deposit/fd-interest-rate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "0180dd3b54b4ac02",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  14,
                                 "label":  "7 days to 14 days",
                                 "generalRate":  0.0375,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  275,
                                 "maxDays":  364,
                                 "label":  "9 months 1 day to \u003c 1 Year",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  455,
                                 "label":  "1 Year to \u003c 15 months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.077
                             },
                             {
                                 "minDays":  456,
                                 "maxDays":  547,
                                 "label":  "15 months to \u003c 18 months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  638,
                                 "label":  "18 months to \u003c 21 months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  639,
                                 "maxDays":  730,
                                 "label":  "21 months to 2 years",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "2 year 1 day to 3 years",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "3 year 1 day to 5 years",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "5 year 1 day to 10 years",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.067
                             }
                         ],
        "rate_source":  "Official Bank Website"
    },
    {
        "name":  "ICICI Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  17.2,
        "gnpa_percent":  1.4,
        "rate_url":  "https://www.icici.bank.in/personal-banking/deposits/fixed-deposit",
        "notes":  "Verified 7.25% p.a. for Senior Citizens on 15m to \u003c18m. Systemic D-SIB with CRISIL AAA safety.",
        "penalty":  "0.50% / 1.00%",
        "penalty_url":  "https://www.icicibank.com/personal-banking/terms-and-conditions",
        "conditions":  "IF tenure \u003c 1 year -\u003e 0.50% penalty; IF tenure \u003e= 1 year -\u003e 1.00% penalty; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.075,
        "general_rate":  0.066,
        "nro_rate":  0.066,
        "nri_rate":  0.066,
        "tenure":  "15 Months to \u003c 18 Months",
        "tenure_url":  "https://www.icici.bank.in/personal-banking/deposits/fixed-deposit",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "81605bc2c290995d",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  29,
                                 "label":  "7 Days to 29 Days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.035
                             },
                             {
                                 "minDays":  30,
                                 "maxDays":  45,
                                 "label":  "30 Days to 45 Days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  60,
                                 "label":  "46 Days to 60 Days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.045
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  90,
                                 "label":  "61 Days to 90 Days",
                                 "generalRate":  0.0525,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  184,
                                 "label":  "91 Days to 184 Days",
                                 "generalRate":  0.059,
                                 "seniorRate":  0.059
                             },
                             {
                                 "minDays":  185,
                                 "maxDays":  270,
                                 "label":  "185 Days to 270 Days",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0615
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 Days to \u003c 1 Year",
                                 "generalRate":  0.0615,
                                 "seniorRate":  0.0615
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  389,
                                 "label":  "1 Year to 389 Days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  390,
                                 "maxDays":  547,
                                 "label":  "390 Days to \u003c 18 Months",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.063
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  730,
                                 "label":  "18 Months to 2 Years",
                                 "generalRate":  0.0635,
                                 "seniorRate":  0.0635
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "_flaggedForReview":  "Quarantined senior_rate drop \u003e= 0.15% (7.50% -\u003e 6.50%)"
    },
    {
        "name":  "IndusInd Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA+",
        "car_percent":  17.2,
        "gnpa_percent":  2.1,
        "rate_url":  "https://www.indusind.bank.in/in/en/personal/rates.html",
        "notes":  "Verified 8.00% p.a. for Senior Citizens on 1y–2y deposits. Strong CRISIL AA+ rating, 17.2% CAR \u0026 0% senior penalty \u003e= 12m.",
        "penalty":  "0% (Sr. Citizen \u003e=12m)",
        "penalty_url":  "https://www.indusind.bank.in/in/en/personal/terms-and-conditions.html",
        "conditions":  "IF Resident Senior Citizen and original tenure \u003e= 12 months -\u003e 0.0% penalty; IF tenure \u003c 12 months -\u003e 1.00% penalty; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0785,
        "general_rate":  0.0725,
        "nro_rate":  0.0725,
        "nri_rate":  0.0725,
        "tenure":  "24 Months",
        "tenure_url":  "https://www.indusind.bank.in/in/en/personal/rates.html",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "352cffe22ad7ee7c",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.0325,
                                 "seniorRate":  0.0375
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 days to 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  60,
                                 "label":  "46 days to 60 days",
                                 "generalRate":  0.045,
                                 "seniorRate":  0.05
                             },
                             {
                                 "minDays":  61,
                                 "maxDays":  90,
                                 "label":  "61 days to 90 days",
                                 "generalRate":  0.0475,
                                 "seniorRate":  0.0525
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  120,
                                 "label":  "91 days to 120 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  121,
                                 "maxDays":  179,
                                 "label":  "121 days to 179 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  180,
                                 "label":  "180 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  210,
                                 "label":  "181 days to 210 days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  211,
                                 "maxDays":  269,
                                 "label":  "211 days to 269 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  270,
                                 "maxDays":  364,
                                 "label":  "270 days to 364 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  274,
                                 "maxDays":  274,
                                 "label":  "09 Months",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "12 Months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  544,
                                 "label":  "1 Year to below 1 Year 6 Month",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  456,
                                 "maxDays":  456,
                                 "label":  "15 Months",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  545,
                                 "maxDays":  577,
                                 "label":  "1 Year 6 months to below 1 Year 7 months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 Months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  578,
                                 "maxDays":  729,
                                 "label":  "1 Year 7 months to below 2 Years",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  639,
                                 "maxDays":  639,
                                 "label":  "21 Months",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  730,
                                 "label":  "24 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1095,
                                 "label":  "2 Years to 3 Years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  821,
                                 "maxDays":  821,
                                 "label":  "27 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  913,
                                 "maxDays":  913,
                                 "label":  "30 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  1004,
                                 "maxDays":  1004,
                                 "label":  "33 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1095,
                                 "label":  "36 Months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0785
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1854,
                                 "label":  "Above 3 Years up to below 61 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1186,
                                 "maxDays":  1186,
                                 "label":  "39 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1278,
                                 "maxDays":  1278,
                                 "label":  "42 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1369,
                                 "maxDays":  1369,
                                 "label":  "45 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1460,
                                 "maxDays":  1460,
                                 "label":  "48 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1551,
                                 "maxDays":  1551,
                                 "label":  "51 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1612,
                                 "maxDays":  1612,
                                 "label":  "53 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1703,
                                 "maxDays":  1703,
                                 "label":  "56 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1795,
                                 "maxDays":  1795,
                                 "label":  "59 Months",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  1825,
                                 "label":  "5 years",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1886,
                                 "maxDays":  1886,
                                 "label":  "62 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  1977,
                                 "maxDays":  1977,
                                 "label":  "65 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2068,
                                 "maxDays":  2068,
                                 "label":  "68 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2190,
                                 "maxDays":  2190,
                                 "label":  "72 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2281,
                                 "maxDays":  2281,
                                 "label":  "75 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2373,
                                 "maxDays":  2373,
                                 "label":  "78 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2464,
                                 "maxDays":  2464,
                                 "label":  "81 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2555,
                                 "maxDays":  2555,
                                 "label":  "84 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2646,
                                 "maxDays":  2646,
                                 "label":  "87 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2738,
                                 "maxDays":  2738,
                                 "label":  "90 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2829,
                                 "maxDays":  2829,
                                 "label":  "93 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  2920,
                                 "maxDays":  2920,
                                 "label":  "96 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  3011,
                                 "maxDays":  3011,
                                 "label":  "99 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  3650,
                                 "maxDays":  3650,
                                 "label":  "120 Months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "selection_score":  68.3,
        "strength_score":  82,
        "_flaggedForReview":  "Blocked partial slab overwrite (48 complete -\u003e 32 incomplete slabs)",
        "category_rank":  7
    },
    {
        "name":  "Jammu \u0026 Kashmir Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  15.1,
        "gnpa_percent":  3.9,
        "rate_url":  "https://jkb.bank.in/interest-rates",
        "notes":  "Verified 7.30% p.a. for Senior Citizens on 1 Year to 2 Years callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.jkbank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on card rate for period held; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.074,
        "general_rate":  0.069,
        "nro_rate":  0.068,
        "nri_rate":  0.069,
        "tenure":  "888 days",
        "tenure_url":  "https://jkb.bank.in/interest-rates",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  30,
                                 "label":  "7 days to 30 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  31,
                                 "maxDays":  45,
                                 "label":  "31 days to 45 days",
                                 "generalRate":  0.0375,
                                 "seniorRate":  0.0425
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "91 days to 180 days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  270,
                                 "label":  "181 days to 270 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  271,
                                 "maxDays":  364,
                                 "label":  "271 days to less than 1 year",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  547,
                                 "label":  "1 year to less than 18 months",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  729,
                                 "label":  "18 months to less than 2 years",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  887,
                                 "label":  "2 years to 887 days",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             },
                             {
                                 "minDays":  889,
                                 "maxDays":  1824,
                                 "label":  "889 days to less than 5 years",
                                 "generalRate":  0.067,
                                 "seniorRate":  0.072
                             },
                             {
                                 "minDays":  1776,
                                 "maxDays":  1776,
                                 "label":  "888 days",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 years to 10 years",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0725
                             }
                         ],
        "rate_source":  "Picked from Aggregator (RateScan)",
        "aggregator_updated_at":  "2026-12-25",
        "_slabsVerifiedThisRun":  true
    },
    {
        "name":  "Karnataka Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA-",
        "car_percent":  17.6,
        "gnpa_percent":  3.5,
        "rate_url":  "https://www.karnatakabank.bank.in/personal/term-deposits/fixed-deposit",
        "notes":  "Verified 7.50% p.a. for Senior Citizens on 375 Days callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://karnatakabank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty below applicable card rate; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0775,
        "general_rate":  0.0725,
        "nro_rate":  0.0665,
        "nri_rate":  0.071,
        "tenure":  "15 months",
        "tenure_url":  "https://www.karnatakabank.bank.in/personal/term-deposits/fixed-deposit",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 days to 45 days",
                                 "generalRate":  0.035,
                                 "seniorRate":  0.04
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.0425,
                                 "seniorRate":  0.0475
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 days to 179 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  364,
                                 "label":  "180 days to below 1 year",
                                 "generalRate":  0.059,
                                 "seniorRate":  0.064
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  554,
                                 "label":  "1 year to 554 days",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  456,
                                 "maxDays":  456,
                                 "label":  "15 months",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0775
                             },
                             {
                                 "minDays":  555,
                                 "maxDays":  555,
                                 "label":  "555 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  556,
                                 "maxDays":  730,
                                 "label":  "556 days to 2 years",
                                 "generalRate":  0.062,
                                 "seniorRate":  0.067
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 years to 3 years",
                                 "generalRate":  0.061,
                                 "seniorRate":  0.066
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 years to 5 years",
                                 "generalRate":  0.061,
                                 "seniorRate":  0.066
                             },
                             {
                                 "minDays":  1110,
                                 "maxDays":  1110,
                                 "label":  "555 days",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 years to 10 years",
                                 "generalRate":  0.055,
                                 "seniorRate":  0.06
                             }
                         ],
        "rate_hash":  "69f7cf16477be0bd",
        "rate_source":  "Official Bank Website",
        "category_rank":  10
    },
    {
        "name":  "Nainital Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A",
        "car_percent":  14.5,
        "gnpa_percent":  2.8,
        "rate_url":  "https://www.nainitalbank.bank.in/en/pages/interest-rate",
        "notes":  "Verified 7.40% p.a. Senior Citizen / 6.90% General on 555 Days (Naini Vaibhav) effective 18.12.2026.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.nainitalbank.co.in/terms-and-conditions",
        "conditions":  "IF premature closure -\u003e 1.00% penalty on rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.074,
        "general_rate":  0.069,
        "nro_rate":  0.0675,
        "nri_rate":  0.0675,
        "tenure":  "555 Days",
        "tenure_url":  "https://www.nainitalbank.bank.in/en/pages/interest-rate",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  269,
                                 "label":  "less than 270 days",
                                 "generalRate":  0.0495,
                                 "seniorRate":  0.0495
                             },
                             {
                                 "minDays":  7,
                                 "maxDays":  3650,
                                 "label":  "upto 10 years",
                                 "generalRate":  0.0535,
                                 "seniorRate":  0.0535
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  180,
                                 "label":  "180 days",
                                 "generalRate":  0.0495,
                                 "seniorRate":  0.0495
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  270,
                                 "label":  "180 days to 270 days",
                                 "generalRate":  0.0495,
                                 "seniorRate":  0.0545
                             },
                             {
                                 "minDays":  270,
                                 "maxDays":  270,
                                 "label":  "270 days",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0575
                             },
                             {
                                 "minDays":  270,
                                 "maxDays":  365,
                                 "label":  "270 days to 1 year",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  548,
                                 "label":  "1 year to 18 months",
                                 "generalRate":  0.064,
                                 "seniorRate":  0.069
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 Days",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.066
                             },
                             {
                                 "minDays":  548,
                                 "maxDays":  548,
                                 "label":  "18 months",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.064
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  730,
                                 "label":  "Above 18 months to 2 years",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  549,
                                 "maxDays":  3650,
                                 "label":  "Above 18 months",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  555,
                                 "maxDays":  555,
                                 "label":  "555 Days",
                                 "generalRate":  0.069,
                                 "seniorRate":  0.074
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  1095,
                                 "label":  "Above 2 years to 3 years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 years to 5 years",
                                 "generalRate":  0.0575,
                                 "seniorRate":  0.0625
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  3650,
                                 "label":  "Above 5 years to upto 10 years",
                                 "generalRate":  0.0535,
                                 "seniorRate":  0.0585
                             }
                         ],
        "rate_hash":  "e655d05f085f5157",
        "rate_source":  "Official Bank Website",
        "_flaggedForReview":  "Blocked partial slab overwrite (15 complete -\u003e 9 incomplete slabs)"
    },
    {
        "name":  "North East Small Finance Bank",
        "category":  "Small Finance Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL A-",
        "car_percent":  17.8,
        "gnpa_percent":  9.5,
        "rate_url":  "https://slice.bank.in/rates-and-pricing",
        "notes":  "Now slice Small Finance Bank Ltd (formerly North East SFB). Verified via slice.bank.in retail deposit schedule (\u003c ₹3 Cr).",
        "penalty":  "0% (Actual tenure rate)",
        "penalty_url":  "https://slice.bank.in/terms-of-services",
        "conditions":  "IF premature withdrawal -\u003e interest paid at applicable rate for actual period held without charging penalty; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0775,
        "general_rate":  0.0775,
        "nro_rate":  0.0775,
        "nri_rate":  0.0775,
        "tenure":  "1.5 years 1 day - 2 years",
        "tenure_url":  "https://slice.bank.in/rates-and-pricing",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "rate_hash":  "4ec129f0d4851683",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  91,
                                 "maxDays":  180,
                                 "label":  "3 months - 6 months",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.06
                             },
                             {
                                 "minDays":  181,
                                 "maxDays":  365,
                                 "label":  "6 months 1 day - 1 year",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  548,
                                 "label":  "1 year - 1.5 years",
                                 "generalRate":  0.0725,
                                 "seniorRate":  0.0725
                             }
                         ],
        "rate_source":  "Official Bank Website",
        "_flaggedForReview":  "Quarantined senior_rate drop \u003e= 0.15% (7.75% -\u003e 7.25%)"
    },
    {
        "name":  "State Bank of India",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AAA",
        "car_percent":  15.2,
        "gnpa_percent":  1.81,
        "rate_url":  "https://sbi.bank.in/web/interest-rates/deposit-rates/retail-domestic-term-deposits",
        "notes":  "Verified 7.15% Senior / 6.65% General on 2-3Y table and 7.25% Senior / 6.75% General on Sapta Nidhi (777 Days) w.e.f. 15.12.2026.",
        "penalty":  "0.50% / 1.00%",
        "penalty_url":  "https://sbi.co.in/web/personal-banking/terms-and-conditions",
        "conditions":  "IF retail deposit \u003c= ₹5,00,000 -\u003e 0.50% penalty; IF retail deposit \u003e ₹5,00,000 -\u003e 1.00% penalty; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0715,
        "general_rate":  0.0665,
        "nro_rate":  0.0665,
        "nri_rate":  0.0665,
        "tenure":  "2 years to less than 3 years",
        "tenure_url":  "https://sbi.bank.in/web/interest-rates/deposit-rates/retail-domestic-term-deposits",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T09:28:10.909Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  7,
                                 "maxDays":  45,
                                 "label":  "7 days to 45 days",
                                 "generalRate":  0.0305,
                                 "seniorRate":  0.0355
                             },
                             {
                                 "minDays":  46,
                                 "maxDays":  90,
                                 "label":  "46 days to 90 days",
                                 "generalRate":  0.05,
                                 "seniorRate":  0.055
                             },
                             {
                                 "minDays":  91,
                                 "maxDays":  179,
                                 "label":  "91 days to 179 days",
                                 "generalRate":  0.052,
                                 "seniorRate":  0.057
                             },
                             {
                                 "minDays":  180,
                                 "maxDays":  210,
                                 "label":  "180 days to 210 days",
                                 "generalRate":  0.0565,
                                 "seniorRate":  0.0615
                             },
                             {
                                 "minDays":  211,
                                 "maxDays":  364,
                                 "label":  "211 days to less than 1 year",
                                 "generalRate":  0.059,
                                 "seniorRate":  0.064
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  729,
                                 "label":  "1 Year to less than 2 years",
                                 "generalRate":  0.065,
                                 "seniorRate":  0.07
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years to less than 3 years",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0715
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  1824,
                                 "label":  "3 years to less than 5 years",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1825,
                                 "maxDays":  3650,
                                 "label":  "5 years and up to 10 years",
                                 "generalRate":  0.0605,
                                 "seniorRate":  0.0705
                             }
                         ],
        "rate_hash":  "51b63f18b4f2e6aa",
        "rate_source":  "Official Bank Website"
    },
    {
        "name":  "Tamilnad Mercantile Bank",
        "category":  "Private Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  29.3,
        "gnpa_percent":  1.4,
        "rate_url":  "https://www.tmb.bank.in/personal/deposits/tmb-basic-fixed-deposit-account",
        "notes":  "Verified 7.50% p.a. for Senior Citizens on 400 Days deposits. Outstanding 29.3% CAR \u0026 1.4% GNPA.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.tmbnet.in/terms-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on rate for period held; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.076,
        "general_rate":  0.071,
        "nro_rate":  0.071,
        "nri_rate":  0.071,
        "tenure":  "1 year",
        "tenure_url":  "https://www.tmb.bank.in/personal/deposits/tmb-basic-fixed-deposit-account",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  271,
                                 "maxDays":  299,
                                 "label":  "271 days to 299 days",
                                 "generalRate":  0.0665,
                                 "seniorRate":  0.0665
                             },
                             {
                                 "minDays":  301,
                                 "maxDays":  364,
                                 "label":  "301 days to less than 1 year",
                                 "generalRate":  0.0675,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  366,
                                 "maxDays":  566,
                                 "label":  "Above 1 year to 566 days",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  568,
                                 "maxDays":  677,
                                 "label":  "568 days to 677 days",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  679,
                                 "maxDays":  729,
                                 "label":  "679 days to less than 2 years",
                                 "generalRate":  0.071,
                                 "seniorRate":  0.076
                             },
                             {
                                 "minDays":  730,
                                 "maxDays":  1094,
                                 "label":  "2 years to less than 3 years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             },
                             {
                                 "minDays":  1095,
                                 "maxDays":  3650,
                                 "label":  "3 years to 10 years",
                                 "generalRate":  0.07,
                                 "seniorRate":  0.075
                             }
                         ],
        "rate_hash":  "1e8e2ee94ad2c560",
        "rate_source":  "Official Bank Website",
        "category_rank":  6,
        "selection_score":  70.9,
        "strength_score":  90
    },
    {
        "name":  "UCO Bank",
        "category":  "Public Sector Bank",
        "dicgc":  "Yes (Up to ₹5 Lakh)",
        "crisil_rating":  "CRISIL AA",
        "car_percent":  17,
        "gnpa_percent":  3.2,
        "rate_url":  "https://www.uco.bank.in/en/web/guest/fixed-deposit",
        "notes":  "Verified 7.15% p.a. for Senior Citizens on 444 Days callable retail deposits.",
        "penalty":  "1.00%",
        "penalty_url":  "https://www.ucobank.com/terms-and-conditions",
        "conditions":  "IF premature withdrawal -\u003e 1.00% penalty on rate for period run; IF closed \u003c 7 days -\u003e no interest.",
        "senior_rate":  0.0735,
        "general_rate":  0.0685,
        "nro_rate":  0.063,
        "nri_rate":  0.063,
        "tenure":  "535 days",
        "tenure_url":  "https://www.uco.bank.in/en/web/guest/fixed-deposit",
        "last_verified":  "2026-12-25T12:34:35.323Z",
        "performance_verified":  "2026-12-15T06:35:00.000Z",
        "tenure_slabs":  [
                             {
                                 "minDays":  365,
                                 "maxDays":  365,
                                 "label":  "1 year",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  444,
                                 "maxDays":  444,
                                 "label":  "444 days",
                                 "generalRate":  0.066,
                                 "seniorRate":  0.071
                             },
                             {
                                 "minDays":  445,
                                 "maxDays":  534,
                                 "label":  "445 days to 534 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  535,
                                 "maxDays":  535,
                                 "label":  "535 days",
                                 "generalRate":  0.0685,
                                 "seniorRate":  0.0735
                             },
                             {
                                 "minDays":  536,
                                 "maxDays":  730,
                                 "label":  "536 days to 2 years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  731,
                                 "maxDays":  999,
                                 "label":  "Above 2 years - 999 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  809,
                                 "maxDays":  3650,
                                 "label":  "Above 1 year 443 days",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  1000,
                                 "maxDays":  1000,
                                 "label":  "1000 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  1001,
                                 "maxDays":  1095,
                                 "label":  "1001 days to 3 years",
                                 "generalRate":  0.0625,
                                 "seniorRate":  0.0675
                             },
                             {
                                 "minDays":  1096,
                                 "maxDays":  1825,
                                 "label":  "Above 3 years - 5 years",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  1826,
                                 "maxDays":  1999,
                                 "label":  "Above 5 years - 1999 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  2000,
                                 "maxDays":  2000,
                                 "label":  "2000 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  2001,
                                 "maxDays":  2999,
                                 "label":  "2001 days to 2999 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             },
                             {
                                 "minDays":  3000,
                                 "maxDays":  3000,
                                 "label":  "3000 Days",
                                 "generalRate":  0.063,
                                 "seniorRate":  0.068
                             },
                             {
                                 "minDays":  3001,
                                 "maxDays":  3650,
                                 "label":  "Above 3000 days",
                                 "generalRate":  0.06,
                                 "seniorRate":  0.065
                             }
                         ],
        "rate_hash":  "375f64cf7a288809",
        "rate_source":  "Official Bank Website",
        "selection_score":  52.5,
        "strength_score":  76,
        "_flaggedForReview":  "Blocked shrinking slab table (15 -\u003e 3 slabs)",
        "category_rank":  10
    }
];
if (typeof module !== 'undefined') {
  module.exports = RBI_BANKS;
  module.exports.RBI_BANKS = RBI_BANKS;
  module.exports.RBI_ALL_BANKS = RBI_ALL_BANKS;
}
