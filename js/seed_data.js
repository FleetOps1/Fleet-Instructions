// Seed Database for Offline / Standalone Fallback
const INITIAL_DATABASE = {
  "categories": [
    {
      "id": "truck_anatomy",
      "name": "Truck Anatomy",
      "icon": "truck",
      "color": "cyan",
      "description": "Truck parts nomenclature, Freightliner Cascadia diagrams, schematics & component photos"
    },
    {
      "id": "fleet_instructions",
      "name": "Fleet Instructions",
      "icon": "clipboard",
      "color": "amber",
      "description": "Unit swap protocols, PTI walkaround SOP, Samsara ELD setup, DVIR & winter operations"
    },
    {
      "id": "brakes",
      "name": "Brakes & Air System",
      "icon": "brake",
      "color": "red",
      "description": "Air leaks, air dryer purge, gladhands, frozen lines, low air warning"
    },
    {
      "id": "trailer",
      "name": "Trailer",
      "icon": "trailer",
      "color": "amber",
      "description": "Trailer doors, landing gear, tandem sliders, reefers, kingpin, seals & roof leaks"
    },
    {
      "id": "accidents",
      "name": "Accidents",
      "icon": "alertTriangle",
      "color": "red",
      "description": "Collision protocol, 911 police/EMS, 360° photo checklist, DOT drug & alcohol testing and towing"
    },
    {
      "id": "engine",
      "name": "Engine & Mechanical",
      "icon": "engine",
      "color": "orange",
      "description": "Cooling, belts, turbo, oil & fuel leaks, water pump, thermostat"
    },
    {
      "id": "tires",
      "name": "Tires & Wheels",
      "icon": "tire",
      "color": "blue",
      "description": "Nails in tire, blowouts, PSI drops, hub seals, tread wear & steer issues"
    },
    {
      "id": "safety_cab",
      "name": "Cab, Glass & Safety Sensors",
      "icon": "truck",
      "color": "cyan",
      "description": "Windshield DOT specs, lane departure camera, radar sensors, fifth wheel"
    },
    {
      "id": "emissions",
      "name": "Emissions & DEF / DPF",
      "icon": "exhaust",
      "color": "purple",
      "description": "Parked regen, DEF quality, doser crystallization, 5 MPH derate timer"
    },
    {
      "id": "electrical",
      "name": "Electrical & Batteries",
      "icon": "battery",
      "color": "yellow",
      "description": "Alternator charging, sleeper inverter, starter click, trailer lights, fuses"
    },
    {
      "id": "transmission",
      "name": "Transmission & Drivetrain",
      "icon": "transmission",
      "color": "indigo",
      "description": "DT12 automated manual, clutch calibration, driveline vibration, diff locks"
    },
    {
      "id": "hvac",
      "name": "HVAC & Cab Comfort",
      "icon": "snowflake",
      "color": "teal",
      "description": "Bunk heaters (Espar/Webasto), A/C compressor, cabin air filters"
    },
    {
      "id": "sops",
      "name": "Fleet SOPs & Procedures",
      "icon": "clipboard",
      "color": "emerald",
      "description": "Roadside breakdown rules, towing safety protocols, emergency dispatch"
    },
    {
      "id": "useful_links",
      "name": "Useful Websites & Links",
      "icon": "clipboard",
      "color": "blue",
      "description": "PDF scanners, merge/compress tools, fleet portals & useful dispatch websites"
    }
  ],
  "usefulLinks": [
    {
      "id": "link-ilovepdf",
      "title": "iLovePDF",
      "url": "https://www.ilovepdf.com/",
      "description": "Merge, split, compress, and convert PDF documents"
    },
    {
      "id": "link-smallpdf",
      "title": "Smallpdf",
      "url": "https://smallpdf.com/",
      "description": "Scan, convert, compress, and e-sign PDFs online"
    },
    {
      "id": "link-camscanner",
      "title": "CamScanner",
      "url": "https://www.camscanner.com/",
      "description": "Scan receipts, BOLs, and paper documents to PDF"
    }
  ],
  "issues": [
    {
      "id": "issue-1798804218418",
      "categoryId": "brakes",
      "title": "Active Brake Assist Not Available",
      "shopUrgency": "",
      "dashCodes": "Active Brake Assist Not Available",
      "symptoms": [],
      "driverSteps": [
        "Need to complete reset",
        "",
        "1. Turn off the truck.",
        "",
        "2. Cycle the truck key at the key ring to ON and OFF sections 6 times.",
        "",
        "3. After 6th time set the key position to OFF and wait 5-10 seconds.",
        "",
        "4. After the set interval time start the truck."
      ],
      "images": [
        "uploads/img_25ae4d3b_image.png"
      ],
      "notes": "",
      "updatedAt": "2027-01-01T11:50:18.418Z"
    },
    {
      "id": "links-pdf-tools",
      "categoryId": "useful_links",
      "title": "PDF Scan, Merge & Edit Tools",
      "shopUrgency": "routine_sop",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "iLovePDF (Merge, Split, Compress PDF): https://www.ilovepdf.com/",
        "Smallpdf (Scan, Convert, Sign PDF): https://smallpdf.com/",
        "CamScanner Web (Scan Documents to PDF): https://www.camscanner.com/"
      ],
      "images": [],
      "notes": "Add any other useful fleet websites here using Edit Issue or + Add Issue.",
      "updatedAt": "2026-12-30T16:30:00.000Z"
    },
    {
      "id": "issue-1798572606548",
      "categoryId": "trailer",
      "title": "Stability Controls Not Working Service Required",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "1. Turn off the truck.",
        "",
        "2. Cycle the truck key at the key ring to ON and OFF sections 6 times.",
        "",
        "3. After 6th time set the key position to OFF and wait 5-10 seconds.",
        "",
        "4. After the set interval time start the truck."
      ],
      "images": [
        "uploads/img_6e02a912_image.png"
      ],
      "notes": "",
      "updatedAt": "2026-12-29T19:30:06.548Z"
    },
    {
      "id": "issue-1798562296977",
      "categoryId": "fleet_instructions",
      "title": "Windshield Replacement at Parking Lot",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "❗ IMPORTANT: ",
        "",
        "Always verify truck keys location with the driver before sending mobile service to parking ✅"
      ],
      "images": [],
      "notes": "",
      "updatedAt": "2026-12-29T16:38:16.977Z"
    },
    {
      "id": "issue-1798126934522",
      "categoryId": "engine",
      "title": "Regeneration",
      "shopUrgency": "",
      "dashCodes": "To Start Regeneration Press Ok",
      "symptoms": [],
      "driverSteps": [
        "Try this https://youtu.be/DCOkXXFvk1w"
      ],
      "images": [
        {
          "url": "uploads/img_fc709750_image.png",
          "caption": "To Start Regeneration Press Ok",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "",
      "updatedAt": "2026-12-24T15:42:14.523Z"
    },
    {
      "id": "issue-1797955519701",
      "categoryId": "fleet_instructions",
      "title": "DVIR",
      "shopUrgency": "",
      "dashCodes": "DVIR template",
      "symptoms": [],
      "driverSteps": [
        "It's your DVIR report in case DOT will stop you. Show it to them and tell that you were aware about the ISSUE and rolling to the shop to deal with it ",
        "",
        "https://app.trackproeld.com/reports/dvir-reports"
      ],
      "images": [],
      "notes": "",
      "updatedAt": "2026-12-22T16:05:19.701Z"
    },
    {
      "id": "issue-1797949689300",
      "categoryId": "engine",
      "title": "Diesel Treatment",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Winter Safety Reminder: Use Diesel Treatment",
        "",
        "Cold weather is hard on diesel engines. Please use STP Diesel Treatment as directed to keep your fuel system clean, reduce smoke, and help with smoother cold-weather starts.",
        "",
        "How to use: Pour the entire 200 ml bottle into a full fuel tank (one bottle treats 50–60 L / ~13–16 US gallons).",
        "",
        "How often: Use every 1,250 miles (2,000 km).",
        "",
        "Safety: Keep away from heat, sparks, and open flames (no smoking), and wash your hands promptly with soap and water if it gets on your skin.",
        "",
        "Here's the video instruction:",
        "https://www.youtube.com/watch?v=PVNFOyMPwtI"
      ],
      "images": [
        {
          "url": "uploads/img_15b8752b_image.png",
          "caption": "STP Diesel Treatment",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "",
      "updatedAt": "2026-12-22T14:28:09.300Z"
    },
    {
      "id": "issue-1797948974324",
      "categoryId": "engine",
      "title": "Air Tanks Drain",
      "shopUrgency": "",
      "dashCodes": "Drain Your Air Tanks Daily",
      "symptoms": [],
      "driverSteps": [
        "Here's a quick video showing how to do it:",
        "https://youtu.be/hqC64Xhlyrw?si=t1g51dEs5wj4akfm&t=34"
      ],
      "images": [],
      "notes": "",
      "updatedAt": "2026-12-22T14:16:14.324Z"
    },
    {
      "id": "issue-1797878789315",
      "categoryId": "trailer",
      "title": "Trailer Tandem",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Driver is unable to unlock the tandem to slide them to the back",
        "",
        "Apply trailer parking brake, wait 5 minutes, let it pump air in trailer airtanks, and than try again"
      ],
      "images": [
        "uploads/img_7eebecfe_image.png"
      ],
      "notes": "",
      "updatedAt": "2026-12-21T18:46:29.315Z"
    },
    {
      "id": "issue-1797360198628",
      "categoryId": "truck_anatomy",
      "title": "Windshield Water Strains Leakage",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "This happens when the truck wasn't cooled down after a windshield replacement. ",
        "We need to reseal the windshield"
      ],
      "images": [
        {
          "url": "uploads/img_d3b180f9_image.png",
          "caption": "water strains",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "",
      "updatedAt": "2026-12-15T18:43:48.762Z"
    },
    {
      "id": "issue-1796922512135",
      "categoryId": "trailer",
      "title": "ABS Not Working Service Required",
      "shopUrgency": "",
      "dashCodes": "ABS Not Working Service Required",
      "symptoms": [],
      "driverSteps": [
        "try to press the brakes 5-6 times it suppose to reset the abs light",
        "",
        "Reset ABS lights truck and trailer:",
        "https://www.youtube.com/watch?v=oa9CMhZO1Nk"
      ],
      "images": [
        "uploads/img_c89325c7_image.png"
      ],
      "notes": "",
      "updatedAt": "2026-12-10T17:08:32.135Z"
    },
    {
      "id": "issue-1796746484027",
      "categoryId": "engine",
      "title": "DPF Regen Prohibited Due to Fault Service Immediately",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Need to perform park regen",
        "",
        "https://youtu.be/a3lBFDMHCbw?si=0cG6JcgUuGCxdZ17"
      ],
      "images": [
        {
          "url": "uploads/img_3f41662c_image.png",
          "caption": "DPF Regen Prohibited Due to Fault Service Immediately",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "",
      "updatedAt": "2026-12-08T16:17:54.134Z"
    },
    {
      "id": "issue-1796062583045",
      "categoryId": "engine",
      "title": "8550, 8404 Can't do force regen",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "❗ IMPORTANT:  shutdown kill switch for 15 min, or just wait will disappear with next regen"
      ],
      "images": [],
      "notes": "",
      "updatedAt": "2026-11-30T18:16:23.045Z"
    },
    {
      "id": "issue-1796055517067",
      "categoryId": "engine",
      "title": "Manual Regeneration Not Allowed",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "How to do regen with digital dashboard",
        "https://youtu.be/etql8L62oqU?is=e4Piw7KcZxdWHZDd",
        "",
        "if didn't help, need to send to the shop for force regen"
      ],
      "images": [
        "uploads/img_43f06a3c_image.png",
        "uploads/img_3b335626_image.png",
        "uploads/img_525a9977_image.png"
      ],
      "notes": "",
      "updatedAt": "2026-11-30T16:18:37.068Z"
    },
    {
      "id": "issue-1795719397705",
      "categoryId": "trailer",
      "title": "Trailer Light indicating tire air leak",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [],
      "images": [
        "uploads/img_a794da53_image.png"
      ],
      "notes": "That is the MTIS Indicator Light—short for Meritor Tire Inflation System (also commonly called an ATIS or Automatic Tire Inflation System light).",
      "updatedAt": "2026-11-26T19:03:29.440Z"
    },
    {
      "id": "issue-1795100544355",
      "categoryId": "fleet_instructions",
      "title": "Accounts Love's / Southern Tire Mart / SRC",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Pilot / Southern Tire Mart Account Number 32933",
        "Love’s SRC account number 3741370"
      ],
      "images": [],
      "notes": "",
      "updatedAt": "2026-11-26T19:05:57.147Z"
    },
    {
      "id": "issue-1795098043938",
      "categoryId": "tires",
      "title": "How to put snow chains",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Here's the instruction on how to put snow chains:",
        "https://www.youtube.com/watch?v=upVg9wERKWg"
      ],
      "images": [],
      "notes": "",
      "updatedAt": "2026-11-19T14:20:43.938Z"
    },
    {
      "id": "issue-1795096384592",
      "categoryId": "engine",
      "title": "Transmission Will Not Shift",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "❗ IMPORTANT:  If driver has issues with transmission, need to stop and try to get any details on what's going on with the unit while driving and then send to dealrship, never local shop"
      ],
      "images": [
        "uploads/img_28ffbf9c_image.png",
        {
          "url": "uploads/img_583cca88_image.png",
          "caption": "transmission issue",
          "name": "image.png",
          "type": "image"
        },
        "uploads/img_b78c5953_image.png",
        "uploads/img_f769b07f_image.png",
        "uploads/img_9d2d3504_image.png",
        "uploads/img_1ee7c0d4_image.png"
      ],
      "notes": "",
      "updatedAt": "2026-11-19T15:20:19.602Z"
    },
    {
      "id": "issue-1794949940526",
      "categoryId": "truck_anatomy",
      "title": "Axle Oil Temperature Critical",
      "shopUrgency": "",
      "dashCodes": "Axle Oil Temperature Critical",
      "symptoms": [],
      "driverSteps": [
        "please check rear axle is there oil leak"
      ],
      "images": [
        "uploads/img_269e0dd1_image.png",
        "uploads/img_fa28871a_image.png"
      ],
      "notes": "",
      "updatedAt": "2026-11-17T21:12:20.527Z"
    },
    {
      "id": "issue-1794924135120",
      "categoryId": "trailer",
      "title": "Trailer Side Marker Light Broken",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Can you put everything today and secure it with zip ties?"
      ],
      "images": [
        {
          "url": "uploads/img_2d9371b4_image.png",
          "caption": "Trailer side marker light",
          "name": "image.png",
          "type": "image"
        },
        {
          "url": "uploads/img_0935585a_image.png",
          "caption": "example",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "",
      "updatedAt": "2026-11-17T14:02:54.390Z"
    },
    {
      "id": "issue-1794844373367",
      "categoryId": "engine",
      "title": "Jumpstart",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Don't turn off the truck. find some local truck for jumpstart and search for roadside"
      ],
      "images": [
        {
          "url": "uploads/img_6ed4dbd6_image.png",
          "caption": "Starter Blocked",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "",
      "updatedAt": "2026-12-02T19:09:42.574Z"
    },
    {
      "id": "issue-1794837180707",
      "categoryId": "tires",
      "title": "Tires Type Wear Patterns",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [],
      "images": [
        "uploads/img_c3bd2c8a_image.png"
      ],
      "notes": "",
      "updatedAt": "2026-11-16T13:53:43.221Z"
    },
    {
      "id": "issue-1794507888582",
      "categoryId": "engine",
      "title": "Coolant leak",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Send driver to Love's (supposed to be covered by warranty)"
      ],
      "images": [],
      "notes": "All new company trucks is covered.\nIf not sure about issue, call dealer and ask if it's warranty case.\n\nIf truck won't start, request towing to Love's",
      "updatedAt": "2026-11-12T18:36:12.277Z"
    },
    {
      "id": "issue-1794428616657",
      "categoryId": "engine",
      "title": "WATER IN THE FUEL",
      "shopUrgency": "",
      "dashCodes": "WATER IN THE FUEL",
      "symptoms": [],
      "driverSteps": [
        "TEXT INSTRUCTIONS",
        "ALL YOU NEED",
        "",
        "A. Water bottle or bucket (Anything where you will drain)",
        "",
        "B. Hose",
        "",
        "1. In the bottom of fuel module you should find black square peg and spin it until fluid comes out.",
        "",
        "2. Should be connected hose and put all liquid in a water bottle or bucket.",
        "",
        "3. You should stop when you get green fluid coming through",
        "",
        "",
        "https://www.youtube.com/watch?v=qh-1KMt7BTY"
      ],
      "images": [
        {
          "url": "uploads/img_064e392c_image.png",
          "caption": "",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "",
      "updatedAt": "2026-11-11T20:23:36.657Z"
    },
    {
      "id": "issue-1794407889238",
      "categoryId": "sops",
      "title": "Air Pressure Gauge",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "10-120 PSI air gauge"
      ],
      "images": [
        {
          "url": "uploads/img_5bfd9c22_image.png",
          "caption": "Air Pressure Tire Gauge",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "",
      "updatedAt": "2026-11-11T14:38:09.238Z"
    },
    {
      "id": "issue-1794407797852",
      "categoryId": "electrical",
      "title": "Engine Protection Performing Shutdown / Coolant Sensor",
      "shopUrgency": "",
      "dashCodes": "Engine Protection Performing Shutdown",
      "symptoms": [],
      "driverSteps": [
        "Ask driver:",
        "",
        "1) Check your coolant tank and send a picture",
        "2) is there any coolant check light?",
        "3) https://youtu.be/dD6y21v4krk?si=ZutjNGpzHwrYRl-t",
        "",
        "Please unplug coolant sensor, wait for 5 minutes and start the truck again"
      ],
      "images": [
        {
          "url": "uploads/img_24c07ebb_image.png",
          "caption": "Engine Protection Performing Shutdown",
          "name": "image.png",
          "type": "image"
        },
        {
          "url": "uploads/img_199f1a51_image.png",
          "caption": "",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "",
      "updatedAt": "2026-11-11T14:36:37.853Z"
    },
    {
      "id": "issue-1794405064448",
      "categoryId": "trailer",
      "title": "Any issues with trailer",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Before searching for shops always ask driver to take a picture of the trailer number to clarify whether it's broker's trailer or company trailer, don't start any repair before it's confirmed by broker!"
      ],
      "images": [],
      "notes": "",
      "updatedAt": "2026-11-11T14:42:15.309Z"
    },
    {
      "id": "issue-1794345092163",
      "categoryId": "trailer",
      "title": "Trailer worn brake shoes",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [],
      "images": [
        {
          "url": "uploads/img_f00c2f54_image.png",
          "caption": "Worn Brake Pads",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "Need to replace the brake shoes\n\nNormal price around $600-800",
      "updatedAt": "2026-11-11T19:12:28.455Z"
    },
    {
      "id": "issue-1794344443542",
      "categoryId": "sops",
      "title": "ABA Yard Address",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [],
      "images": [],
      "notes": "297 E S Frontage Rd Unit A, Bolingbrook, IL 60440",
      "updatedAt": "2026-11-10T21:00:43.542Z"
    },
    {
      "id": "issue-1794344371065",
      "categoryId": "sops",
      "title": "ABA Company Address",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [],
      "images": [],
      "notes": "Company name: ABA carriers\nAddress: 4764 FISHBURG RD SUITE D2, HUBER HEIGHTS, OH, 45424\nPhone: (502) 805-3333 ex. 105\nEmail: fleet@abacarriers.com\nrep.",
      "updatedAt": "2026-11-10T20:59:31.065Z"
    },
    {
      "id": "issue-1794344177698",
      "categoryId": "safety_cab",
      "title": "Windshield Crack",
      "shopUrgency": "",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "If it's not bigger than a quarter coin you can apply windshield kit and prevent it from spreading",
        "",
        "Shop to purchase Permatex Windshield Kit:",
        "AutoZone Auto Parts $19",
        "",
        "Instruction on how to apply it:",
        "https://www.youtube.com/watch?v=3Guu88noOic"
      ],
      "images": [
        "uploads/img_05ecf06f_img_0f6155ed_image.png",
        "uploads/img_66410183_image.png",
        "uploads/img_cf73fa8a_image.png"
      ],
      "notes": "",
      "updatedAt": "2026-11-12T17:56:15.987Z"
    },
    {
      "id": "issue-1794159726250",
      "categoryId": "truck_anatomy",
      "title": "Tractor Truck Parts Definition",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [],
      "images": [
        {
          "url": "uploads/01_Tractor_Truck_Parts_Diagram_1.png",
          "caption": "Diagram 1: Tractor Front & Cab Anatomy (Exterior Cab, Hood, Bumper, Mirrors)",
          "name": "01_Tractor_Truck_Parts_Diagram_1.png",
          "type": "image"
        },
        {
          "url": "uploads/02_Tractor_Truck_Parts_Diagram_2.png",
          "caption": "Diagram 2: Chassis & Powertrain Nomenclature (Chassis, Tanks, DPF, Fifth Wheel)",
          "name": "02_Tractor_Truck_Parts_Diagram_2.png",
          "type": "image"
        },
        {
          "url": "uploads/03_Tractor_Truck_Parts_Diagram_3.png",
          "caption": "Diagram 3: Drive Axles, Suspension & Air Brakes (Tandem Axles, Brakes, Tires)",
          "name": "03_Tractor_Truck_Parts_Diagram_3.png",
          "type": "image"
        }
      ],
      "notes": "",
      "shopUrgency": "",
      "createdAt": "2026-11-08T17:42:06.251Z",
      "updatedAt": "2026-11-10T20:51:06.452Z"
    },
    {
      "id": "issue-1794153390233",
      "categoryId": "hvac",
      "title": "How to Reset / Calibrate AC & HVAC on Freightliner New Cascadia",
      "dashCodes": "HVAC Actuator Calibration | Flashing AC Lights",
      "symptoms": [
        "AC blowing warm air on one side or stuck on defrost",
        "Bunk HVAC not responding to temperature changes",
        "Blend door actuator out of synchronization or clicking under dashboard"
      ],
      "driverSteps": [
        "1. Key ON (engine running or off).",
        "2. Turn temperature knob to Full Cold (Max AC).",
        "3. Set fan to speed 1.",
        "4. Press and hold switch #1 (A/C) and #2 (Recirculation) until lights flash.",
        "5. Wait till lights stop flashing (30-60 seconds actuator calibration). Do not turn key off or touch controls during calibration."
      ],
      "images": [
        {
          "url": "uploads/04_Reset_AC_and_HVAC_Cascadia.png",
          "caption": "Freightliner Cascadia AC & HVAC Control Panel Reset (A/C + Recirculation Buttons)",
          "name": "04_Reset_AC_and_HVAC_Cascadia.png",
          "type": "image"
        }
      ],
      "notes": "This recalibrates all electric stepper motors and blend doors on the Freightliner Cascadia HVAC unit to factory zero points.",
      "shopUrgency": "minor",
      "createdAt": "2026-11-08T16:00:00.000Z",
      "updatedAt": "2026-11-08T16:00:00.000Z"
    },
    {
      "id": "issue-1794148523580",
      "categoryId": "truck_anatomy",
      "title": "Freightliner Oil",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Shell Rotella T5 Diesel Engine Oil HD Synthetic Blend 10W-30"
      ],
      "images": [
        {
          "url": "uploads/06_Freightliner_Oil_Rotella_T5.png",
          "caption": "Shell Rotella T5 10W-30",
          "name": "06_Freightliner_Oil_Rotella_T5.png",
          "type": "image"
        }
      ],
      "notes": "",
      "shopUrgency": "",
      "createdAt": "2026-11-08T15:00:00.000Z",
      "updatedAt": "2026-11-10T21:04:41.726Z"
    },
    {
      "id": "issue-1794148785452",
      "categoryId": "truck_anatomy",
      "title": "Freightliner Coolant / Antifreeze",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "Extended Life Coolant (ELC) contains Organic Acid Technology (OAT)"
      ],
      "images": [
        {
          "url": "uploads/05_Freightliner_Coolant_OAT.png",
          "caption": "Freightliner Approved Coolant / Antifreeze: ELC OAT 50/50 Premix (Red/Pink)",
          "name": "05_Freightliner_Coolant_OAT.png",
          "type": "image"
        }
      ],
      "notes": "",
      "shopUrgency": "",
      "createdAt": "2026-11-08T15:10:00.000Z",
      "updatedAt": "2026-11-10T21:04:29.356Z"
    },
    {
      "id": "sop-pre-trip-inspection",
      "categoryId": "fleet_instructions",
      "title": "Pre-Trip Inspection (PTI)",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "GM   please complete PTI of the unit and send pictures when you get a minute",
        "",
        "Make sure everything is covered from this list:",
        "",
        "1. All tires on the truck and trailer",
        "2. Mud flaps on the truck and trailer",
        "3. Liquid levels (oil, coolant, windshield washer, power steering)",
        "4. Air lines",
        "5. Trailer doors and landing gears",
        "6. Truck and trailer pictures from all sides",
        "7. Truck and trailer brake pads",
        "8. Tires with air pressure gauge showing PSI"
      ],
      "images": [
        {
          "url": "uploads/07_PreTrip_Tire_Air_Gauge.png",
          "caption": "Air Pressure Tire Gauge",
          "name": "07_PreTrip_Tire_Air_Gauge.png",
          "type": "image"
        },
        {
          "url": "uploads/08_PreTrip_Tire_Gauge_Measurement.png",
          "caption": "PTI example",
          "name": "08_PreTrip_Tire_Gauge_Measurement.png",
          "type": "image"
        }
      ],
      "updatedAt": "2026-12-02T13:48:13.568Z",
      "shopUrgency": "routine_sop",
      "notes": "RECOMMENDED COLD TIRE PRESSURES (Class 8 / 295/75R22.5):\n\nSteer Axle Tires: 115 PSI (Cold) [Acceptable range: 110 - 120 PSI]\nDrive Tandem Duals: 100 PSI (Cold) [Acceptable range: 95 - 105 PSI]\nTrailer Tandem Duals: 100 PSI (Cold) [Acceptable range: 95 - 105 PSI]\n\nHere's how to remove the wheel covers\nhttps://www.youtube.com/shorts/TPPX19PIUNc\n\nTire Thread Measuring tool\nVideo: https://www.youtube.com/shorts/rJGWEiNZmoc\n\nMinimum Depth: Drive tires (as well as trailer tires) must have a tread groove pattern depth of at least 2/32 of an inch. (Note: Steer tires require a minimum of 4/32 of an inch"
    },
    {
      "id": "sop-ryder-swap",
      "categoryId": "fleet_instructions",
      "title": "Ryder Unit Swap Procedure",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "1) Need to make sure driver retrieve everything prepass, samsara, samsara dashcam, pt30, trip folder, fridge, microwave, straps, chains.(request photo proofs)",
        "2) Need to install everything on the sub",
        "3) Make sure driver will send good pictures of SUB from all sides including fuel level at the moment of pickup/drop (if any external damages will be found make sure driver will mention it)",
        "4) Need to print out company decals, annual inspection and registration for the sub unit right after driver will start driving the sub. Company decals needs to be stick on both sides of the doors. AI and registration can be requested from the same Ryder you are getting the sub or any other Ryder",
        "5) Copy the picture of SUB fuel level send it to “ABA fleet” tagging all the accounting with the date of drop/pickup and transponder# (prepass)",
        "6) Get Ryder email and send pictures of the pickup/drop THE SAME DAY. Example of the email (0101shop@ryder.com)"
      ],
      "images": [
        {
          "url": "uploads/09_PT30_ELD_Cable.png",
          "caption": "PT30 ELD Diagnostic Cable for RP1226 Diagnostic Port",
          "name": "09_PT30_ELD_Cable.png",
          "type": "image"
        },
        {
          "url": "uploads/10_Samsara_Device_Gateway.png",
          "caption": "Samsara Vehicle Gateway (VG54 / VG55 Telematics Device)",
          "name": "10_Samsara_Device_Gateway.png",
          "type": "image"
        },
        {
          "url": "uploads/11_Prepass_Transponder.png",
          "caption": "PrePass Weigh Station & Toll Bypass Transponder",
          "name": "11_Prepass_Transponder.png",
          "type": "image"
        },
        {
          "url": "uploads/12_Samsara_Dashcam.png",
          "caption": "Samsara Dual-Facing AI Dash Cam (CM31 / CM32)",
          "name": "12_Samsara_Dashcam.png",
          "type": "image"
        },
        {
          "url": "uploads/13_Freightliner_Dashboard_Cluster.png",
          "caption": "Dashboard",
          "name": "13_Freightliner_Dashboard_Cluster.png",
          "type": "image"
        },
        {
          "url": "uploads/14_Message_Fuel_Level_Example.png",
          "caption": "Message example",
          "name": "14_Message_Fuel_Level_Example.png",
          "type": "image"
        },
        {
          "url": "uploads/15_ABA_Carriers_Red_Decals.pdf",
          "name": "15_ABA_Carriers_Red_Decals.pdf",
          "size": 0,
          "type": "pdf",
          "caption": "Official ABA Carriers Decals"
        }
      ],
      "updatedAt": "2026-11-12T17:47:03.998Z",
      "shopUrgency": "",
      "notes": ""
    },
    {
      "id": "sop-accident-emergency-protocol",
      "categoryId": "accidents",
      "title": "In Case of an Accident, Always Request the Following Information:",
      "dashCodes": "",
      "symptoms": [],
      "driverSteps": [
        "If truck not drivable - call towing asap, then provide shop",
        "Tow to yard if there's no shop nearby",
        "",
        "- photos of the damages to our unit",
        "- photos of the damages to other unit as many as possible",
        "- videos",
        "- other driver's CDL",
        "- other driver's insurance info",
        "- other vehicle's registration, MC, USDOT",
        "- other vehicle's plate number",
        "- other vehicle's insurance info"
      ],
      "images": [
        {
          "url": "uploads/img_6a9eb706_image.png",
          "caption": "TRUCK & TRL DAMAGES (Telegram Group Example)",
          "name": "image.png",
          "type": "image"
        }
      ],
      "notes": "❗ IMPORTANT: All the damages to our unit send to this group: TRUCK & TRL DAMAGES\n\n🛑 DO NOT: In case if police is asking for the video just tell that you don't have an access, permission to do it and don't provide any files",
      "updatedAt": "2026-11-17T18:40:30.941Z",
      "shopUrgency": "towing_accident"
    },
    {
      "id": "sensor-lane-departure",
      "categoryId": "safety_cab",
      "title": "Lane Departure Warning / Detroit Assurance Camera Unavailable",
      "dashCodes": "Camera Icon Amber | 'Lane Departure Unavailable' | 'Clean Windshield'",
      "symptoms": [
        "Amber camera warning icon illuminated on instrument cluster",
        "Lane departure warning rumble beeps disabled",
        "Digital dash display reads 'Camera View Obstructed' or 'Active Brake Assist Limited'"
      ],
      "driverSteps": [
        "1. Safely pull over at the next rest area or truck stop fuel island.",
        "2. Step outside and inspect the upper center of the windshield where the forward optical camera pod is mounted behind the rearview mirror.",
        "3. Clean exterior glass directly in front of camera lens using glass cleaner and squeegee. Remove squashed bugs, frost, ice glaze, road salt crust, and oily diesel film.",
        "4. Inspect windshield wiper blades: If the upper wiper blade is split, skipping, or streaking directly across the camera viewing window, replace the wiper blade ($15).",
        "5. Turn cab HVAC defroster on HIGH heat to clear any interior windshield fogging or condensation trapped inside the camera plastic bracket.",
        "6. Clear dashboard top: Ensure clipboards, hats, dashboard covers, or toll transponders are not reflecting glare into the bottom of the camera lens pod.",
        "7. Turn ignition OFF for 2 full minutes to let the Detroit Assurance camera module power cycle, then start engine and roll above 15 MPH to verify fault clears."
      ],
      "images": [],
      "updatedAt": "2026-11-08T06:10:00Z",
      "shopUrgency": "scheduled_shop"
    },
    {
      "id": "sensor-radar-obstructed",
      "categoryId": "safety_cab",
      "title": "Forward Radar Sensor Obstructed / Active Brake Assist Disabled",
      "dashCodes": "ABA Warning Triangle | 'Radar Obstructed' | Adaptive Cruise Disabled",
      "symptoms": [
        "Adaptive Cruise Control (ACC) cannot be engaged or disengages suddenly",
        "Active Brake Assist (ABA) disabled warning chime",
        "Forward vehicle distance indicator disappears from cluster"
      ],
      "driverSteps": [
        "1. Pull into a safe parking spot or rest area.",
        "2. Walk to the front center bumper where the Detroit Assurance radar sensor box is located.",
        "3. Check for heavy packed snow, slush, road grime, or dried mud caked over the smooth black plastic radar cover.",
        "4. Gently wipe the radar surface clean using washer fluid and a soft microfiber towel. DO NOT use metal tools or rigid ice scrapers, which scratch the radar lens and degrade radio frequency signals.",
        "5. Check bumper alignment: If the bumper was bumped against a snow bank or dock seal, even a 5-degree bend changes radar pitch and disables the system until mechanical recalibration.",
        "6. Check the electrical wiring harness behind the bumper bracket to confirm plug is seated firmly and not damaged by road debris.",
        "7. Restart engine and drive above 25 MPH on clear road for 1-2 miles. The radar automatically recalibrates and fault clears."
      ],
      "images": [],
      "updatedAt": "2026-11-08T06:10:00Z",
      "shopUrgency": "driver_fix"
    },
    {
      "id": "mech-fifth-wheel-jaws",
      "categoryId": "safety_cab",
      "title": "Fifth Wheel Jaws Won't Lock / Release Handle Stuck Open",
      "dashCodes": "Trailer Coupling Defect | Pre-Trip Tug Test Failure",
      "symptoms": [
        "Tractor backs under trailer, but secondary safety latch does not drop into place",
        "Fifth wheel release handle stays pulled out",
        "Vertical gap visible between trailer upper coupler plate and fifth wheel top"
      ],
      "driverSteps": [
        "1. STOP immediately. Never pull a trailer without 100% visual kingpin jaw verification!",
        "2. Lower landing gear or use tractor rear air suspension dump switch so trailer apron plate rests flush on fifth wheel with ZERO vertical gap.",
        "3. Inspect jaws with flashlight: If jaws are in the closed/tripped position without kingpin inside, use a long screwdriver or pry bar to trip the release lever inside the throat so jaws spring open.",
        "4. In winter cold: Old grease solidifies like hardened wax. Spray locking mechanism generously with penetrating oil (PB Blaster, WD-40, or brake cleaner) to dissolve hardened grease.",
        "5. Back under trailer with positive momentum (firm 2-3 MPH contact) until jaws snap closed with a loud metallic clunk.",
        "6. FLASHLIGHT INSPECTION (MANDATORY): Step between tractor drive tires with flashlight. Look into the throat: verify locking jaws or slide bar wrap completely 360 degrees around the narrow shank of the trailer kingpin.",
        "7. Perform positive tug test in 1st gear against trailer spring brakes before raising landing gear."
      ],
      "images": [],
      "updatedAt": "2026-11-08T06:10:00Z",
      "shopUrgency": "urgent_shop"
    },
    {
      "id": "mech-steering-play",
      "categoryId": "safety_cab",
      "title": "Steering Wheel Free Play & Front-End Wander (DOT 393.209 Limit)",
      "dashCodes": "DOT Scale Inspection Out-of-Service Risk",
      "symptoms": [
        "Steering wheel has more than 2 inches of loose play before front steer tires turn",
        "Truck wanders in highway lanes requiring constant driver steering correction",
        "Clunking or popping noise when turning steering wheel at low speeds"
      ],
      "driverSteps": [
        "1. Park on flat pavement with wheels pointed straight ahead. Engine running.",
        "2. DOT 393.209 REGULATION: For standard 20-inch Freightliner steering wheel, free play CANNOT exceed 2.25 inches (5.7 cm). Any free play over 2.5 inches is an automatic OUT OF SERVICE violation at weigh stations.",
        "3. Measure free play: Turn steering wheel lightly until steer tires begin to move; measure distance traveled along the rim of the wheel.",
        "4. Inspect intermediate steering shaft under hood: Check upper and lower U-joints and slip joint splines for loose wiggle.",
        "5. Check drag link and tie rod ends: Have driver wiggle steering wheel while checking ball sockets for vertical slop.",
        "6. Inspect power steering fluid reservoir: Verify fluid is between MIN and MAX hot marks (Dexron III / ATF)."
      ],
      "images": [],
      "updatedAt": "2026-11-08T06:10:00Z",
      "shopUrgency": "urgent_shop"
    },
    {
      "id": "mech-mud-flap-torn",
      "categoryId": "safety_cab",
      "title": "Mud Flap Torn / Missing on Tractor or Trailer (DOT 393.86)",
      "dashCodes": "Visual Pre-Trip Defect | Weigh Station Level 2 Violation",
      "symptoms": [
        "Mud flap torn off by curb, tire tread debris, or trailer backing into dock",
        "Mud flap sailing high in the wind or dragging on pavement"
      ],
      "driverSteps": [
        "1. DO NOT cross state weigh stations with a missing or raggedly torn mud flap. DOT scale officers issue instant citations for spray suppressant violations.",
        "2. DOT LAW: Mud flap must be no more than 8 inches from the road surface and wide enough to cover the full tread width of rear dual tires.",
        "3. If flap is loose: Re-tighten the 4 mounting carriage bolts and spring hanger bracket.",
        "4. If flap is ripped in half on the road: Buy a standard replacement mud flap (24x30 or 24x36) inside the truck stop store ($18-$25).",
        "5. EMERGENCY TEMP REPAIR: If bolt holes ripped through rubber: Punch 4 new holes 2 inches lower in the remaining rubber using a pocketknife or screwdriver and remount flap.",
        "6. Ensure anti-sail metal bracket or weight is attached so flap does not sail above legal height at highway speeds."
      ],
      "images": [],
      "updatedAt": "2026-11-08T06:10:00Z",
      "shopUrgency": "scheduled_shop"
    },
    {
      "id": "brake-air-dryer-purge",
      "categoryId": "brakes",
      "title": "Air Dryer Purge Valve Stuck Open / Continuous Air Hiss",
      "dashCodes": "Air Needles Drop Rapidly | Low Air Warning Buzzer < 60 PSI",
      "symptoms": [
        "Continuous loud air rushing sound under cab behind front axle",
        "Air compressor runs continuously but primary/secondary needles cannot reach 120 PSI",
        "Air dryer purges every 5-10 seconds instead of once every few minutes"
      ],
      "driverSteps": [
        "1. Park truck safely, set yellow tractor brake.",
        "2. Step out and locate the Bendix AD-9 or AD-IS air dryer mounted on frame rail behind front driver steer tire.",
        "3. Listen at the bottom purge exhaust port. If air is steadily blasting out without stopping, the internal purge valve cartridge is stuck open with carbon/dirt or moisture ice.",
        "4. QUICK UNSTICK TRICK: Take a 1/2 inch wrench or small hammer and gently tap the aluminum body of the air dryer near the governor and purge valve 3-4 times. This often jars the spring-loaded shuttle valve back into its seat.",
        "5. Drain manual air tank pull-lanyards on primary and wet air tanks under battery box to dump excess oil/water sludge.",
        "6. In sub-freezing weather: Pour 2 ounces of Air Brake Antifreeze into compressor intake or thaw bottom purge valve heater (check 15A fuse labeled 'Air Dryer Heater').",
        "7. If air continues blasting uncontrollably: Purge valve cartridge seat is blown and needs a quick-change replacement kit ($45 part at any Loves/Pilot)."
      ],
      "images": [],
      "updatedAt": "2026-11-08T06:10:00Z",
      "shopUrgency": "urgent_shop"
    },
    {
      "id": "tire-nail-slow-leak",
      "categoryId": "tires",
      "title": "Nail / Screw in Drive or Trailer Tire (Slow Leak)",
      "dashCodes": "TPMS Warning Light | Audible hiss or visible puncture",
      "symptoms": [
        "Driver spots nail/screw during walk-around pre-trip or post-trip",
        "Tire gauge reads 75-85 PSI instead of normal 100 PSI",
        "Slow hiss or soapy bubbles around screw head"
      ],
      "driverSteps": [
        "1. DO NOT REMOVE THE NAIL OR SCREW! Leaving it in place acts as a plug and slows down air loss.",
        "2. Use tire pressure gauge to check current PSI (standard cold PSI is 100-105).",
        "3. If PSI is above 75 PSI: Hook up the emergency air hose to the red gladhand or cab chuck, and pump tire up to 105 PSI.",
        "4. Search closest truck stop (Love's, Pilot, TA, Petro) on route within 30-45 minutes.",
        "5. Drive at moderate speed (55-60 MPH) directly to the truck stop tire shop bay. A tire plug/patch in the shop is only $40-$65 vs $500+ roadside fee.",
        "6. If nail is in STEER tire: Steer tires CANNOT be plugged by DOT law. Steer must be inspected and replaced.",
        "7. If nail is in sidewall or shoulder: Cannot be patched legally. Tire must be replaced."
      ],
      "images": [
        "assets/tire_repair_zone.svg"
      ],
      "updatedAt": "2026-11-08T05:30:00Z",
      "shopUrgency": "urgent_shop"
    },
    {
      "id": "tire-steer-worn-tread",
      "categoryId": "tires",
      "title": "Steer Tire Tread Depth & Wear Pattern",
      "dashCodes": "DOT Inspection Failure Risk",
      "symptoms": [
        "Cupping, river wear, or shoulder wear on steer tires",
        "Steering wheel wobble or pull to one side",
        "Tread depth approaching DOT legal minimum"
      ],
      "driverSteps": [
        "1. Check tread depth with tread gauge or coin in 2 adjacent major grooves.",
        "2. DOT LAW: Steer tires MUST have at least 4/32 inch (3.2 mm) tread depth. Drive and trailer tires must have at least 2/32 inch (1.6 mm).",
        "3. Check for exposed steel belts or deep cuts down to fabric (automatic Out of Service at weigh station).",
        "4. If steer tire is 3/32\" or lower, dispatch must schedule replacement at next terminal or Loves fleet account before crossing state line scale.",
        "5. Check steer air pressure - unequal pressure (e.g. 95 vs 115 PSI) causes rapid shoulder wear."
      ],
      "images": [],
      "updatedAt": "2026-11-08T05:30:00Z",
      "shopUrgency": "urgent_shop"
    },
    {
      "id": "emis-parked-regen",
      "categoryId": "emissions",
      "title": "DPF Soot Level High / Parked Regen Procedure",
      "dashCodes": "DPF Lamp Solid / Flashing | HEST Lamp | High Soot Code",
      "symptoms": [
        "DPF icon illuminated on Freightliner dash cluster",
        "Message 'Parked Regen Required' in digital center display",
        "Engine power slightly reduced"
      ],
      "driverSteps": [
        "1. Safely park the truck in an open outdoor paved area. DO NOT park over dry grass or trash (exhaust gets up to 1100°F!).",
        "2. Shift transmission into NEUTRAL (N).",
        "3. Set tractor and trailer PARKING BRAKES (Yellow and Red valves pulled OUT).",
        "4. Release foot off brake and accelerator pedals completely. Disengage cruise control switch.",
        "5. Engine coolant temperature must be at least 150°F (warm engine).",
        "6. Locate the DPF REGEN dash toggle switch. Push and HOLD the switch for 5-7 seconds until you hear engine RPM increase to 1100-1400 RPM.",
        "7. DO NOT touch the pedals or shift lever during the cycle! The cycle takes 30-45 minutes.",
        "8. When finished, engine idle will return to 600 RPM and DPF light will turn OFF."
      ],
      "images": [
        "assets/freightliner_dash_dpf.svg"
      ],
      "updatedAt": "2026-11-08T05:30:00Z",
      "shopUrgency": "driver_fix"
    },
    {
      "id": "emis-def-derate-timer",
      "categoryId": "emissions",
      "title": "DEF Low / 5 MPH Speed Derate Warning",
      "dashCodes": "SPN 5246 FMI 0 | DEF Lamp Flashing | 5 MPH Derate in XX Miles",
      "symptoms": [
        "DEF gauge empty or red warning light blinking",
        "Message 'Engine Derate in XX miles' or 'Speed Limited to 55 MPH / 5 MPH'",
        "Check Engine lamp lit"
      ],
      "driverSteps": [
        "1. Check physical DEF level in DEF tank on driver side skirt.",
        "2. If DEF tank is under 1/4 full: Buy 2-3 jugs of BlueDEF or fill up at the truck stop DEF fuel island pump immediately.",
        "3. After adding DEF: Turn key to ON position for 60 seconds without starting to allow DEF level sensor to calibrate.",
        "4. Start engine and let idle for 5 minutes. The derate timer should clear.",
        "5. If DEF tank is already FULL but dash says empty: DEF header quality sensor failure. Do a hard master battery disconnect reset for 15 minutes."
      ],
      "images": [
        "assets/freightliner_dash_dpf.svg"
      ],
      "updatedAt": "2026-11-08T05:30:00Z",
      "shopUrgency": "urgent_shop"
    },
    {
      "id": "brake-air-gladhand-leak",
      "categoryId": "brakes",
      "title": "Air Leak at Gladhands / Trailer Air Supply Loss",
      "dashCodes": "Low Air Buzzer < 60 PSI | Air Needle Won't Build to 120 PSI",
      "symptoms": [
        "Loud hissing air sound between back of tractor cab and trailer nose",
        "Primary or Secondary air pressure drops rapidly when red button is pushed",
        "Trailer spring brakes drag or smoke from lack of release pressure"
      ],
      "driverSteps": [
        "1. Put tractor parking brake on (yellow knob OUT). Leave trailer charged (red knob IN) to locate leak.",
        "2. Step between cab and trailer. Listen for hiss at Red (Emergency/Supply) and Blue (Service) gladhands.",
        "3. Disconnect the gladhands by twisting upward 90 degrees.",
        "4. Inspect the black rubber grommet/seal inside both tractor and trailer gladhands.",
        "5. QUICK FIX: If seal is damaged and no spare: Pop the rubber seal out with a pocket knife or flat screwdriver, flip it around 180 degrees, and reinstall backwards (the other side is fresh and will seal tight!).",
        "6. Re-couple gladhands firmly until locking tabs seat.",
        "7. Check air dryer purge valve underneath truck behind front steer axle - if purging continuously, tap air dryer governor lightly with wrench handle to unstick shuttle valve."
      ],
      "images": [],
      "updatedAt": "2026-11-08T05:30:00Z",
      "shopUrgency": "driver_fix"
    },
    {
      "id": "brake-frozen-lines-winter",
      "categoryId": "brakes",
      "title": "Frozen Air Lines & Trailer Brakes Locked in Winter",
      "dashCodes": "Trailer Won't Move | Wheels Dragging in Snow | Air Won't Reach Trailer",
      "symptoms": [
        "Temperatures below 20°F (-7°C)",
        "Red trailer air supply button pushed in, but trailer wheels stay locked and drag",
        "Air pressure gauges in tractor show full 120 PSI, but zero air reaches trailer"
      ],
      "driverSteps": [
        "1. DO NOT try to drag trailer across the parking lot - you will flat-spot and ruin all 8 trailer tires ($3,000 damage)!",
        "2. Buy 1 bottle of Air Brake Antifreeze (Methanol / Air Brake Conditioner) at truck stop.",
        "3. Disconnect RED trailer supply gladhand from tractor.",
        "4. Pour 3-4 ounces (half a cup) of Air Brake Antifreeze directly down the red trailer hose / gladhand opening.",
        "5. Also pour 2 ounces into the tractor red emergency line.",
        "6. Reconnect red gladhand firmly.",
        "7. In cab, push RED knob IN and pull OUT 4-5 times to pump alcohol vapor through the valves and melt the ice blockage.",
        "8. Tap trailer brake drums gently with a hammer if brake shoes are frozen to the iron drum with slush."
      ],
      "images": [],
      "updatedAt": "2026-11-08T05:30:00Z",
      "shopUrgency": "driver_fix"
    },
    {
      "id": "trans-dt12-clutch-stuck",
      "categoryId": "transmission",
      "title": "Freightliner DT12 Transmission Fault / Won't Engage Gear",
      "dashCodes": "TRANS FAULT | Flashing 'N' | Transmission Malfunction",
      "symptoms": [
        "Transmission stays in 'N' and will not shift into Drive (D) or Reverse (R)",
        "Clutch actuator chatter or air hiss during shift attempt",
        "'Transmission Service Required' message"
      ],
      "driverSteps": [
        "1. Check air system pressure! Detroit DT12 uses compressed air to shift gears. If primary air pressure is under 90 PSI, transmission CANNOT shift into gear. Build air to 120 PSI first.",
        "2. Step firmly on foot brake pedal and try shifting again.",
        "3. If air is 120 PSI and pedal is pressed but still stuck in N: Perform a hard ECM/TCM Power Cycle Reset.",
        "4. Turn ignition key completely OFF. Remove key.",
        "5. Exit cab, close door, lock cab.",
        "6. Turn off the Main Battery Disconnect switch (usually located on base of driver seat or near battery box).",
        "7. Wait a FULL 10 MINUTES. This allows all transmission control capacitors to drain to zero.",
        "8. Turn Battery Disconnect back ON. Insert key, turn to ON (do not start yet), wait 30 seconds for self-check clicks under floorboard.",
        "9. Start engine, hold foot brake firmly, shift to D. 80% of transient electronic glitches clear after this reset."
      ],
      "images": [],
      "updatedAt": "2026-11-08T05:30:00Z",
      "shopUrgency": "urgent_shop"
    },
    {
      "id": "hvac-bunk-heater-webasto",
      "categoryId": "hvac",
      "title": "Bunk Auxiliary Heater (Webasto / Espar) Won't Start",
      "dashCodes": "Bunk Controller Error Code (F01, F02, E01) | Fan Blows Cold Air",
      "symptoms": [
        "Controller clicks, fan runs 30 seconds blowing cold air, then shuts off",
        "Error code on thermostat dial (e.g., F01 = No start, F02 = Flame out)",
        "Driver cold in sleeper at night"
      ],
      "driverSteps": [
        "1. CHECK FUEL LEVEL IN DIESEL TANKS! Auxiliary bunk heater fuel pickup straw inside the diesel tank stops at 1/4 tank! This is a safety feature so the heater never drains the tank below 25%, allowing the engine to start in the morning. If fuel is under 1/4 tank, heater will starve for fuel.",
        "2. Step outside truck, look underneath cab behind driver door where the small bunk heater exhaust pipe sticks out. Is the exhaust pipe packed with ice, slush, or road mud? Clear pipe with a screwdriver.",
        "3. PERFORM HEATER FUSE RESET:",
        "4. Turn thermostat dial switch to ON.",
        "5. Go to fuse panel (in glove box or under passenger kick panel) and pull the 20A yellow fuse labeled 'Aux Heater / Sleeper HVAC'.",
        "6. Wait 10 seconds with fuse out.",
        "7. Turn thermostat switch OFF in sleeper.",
        "8. Reinsert the 20A fuse into fuse panel.",
        "9. Turn thermostat ON again. The unit will attempt a fresh ignition cycle."
      ],
      "images": [],
      "updatedAt": "2026-11-08T05:30:00Z",
      "shopUrgency": "scheduled_shop"
    }
  ],
  "trash": []
};
