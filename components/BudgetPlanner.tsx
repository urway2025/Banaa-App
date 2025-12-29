import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, FileText, Download, Upload, Sparkles, TrendingUp, Table as TableIcon, PieChart, Loader2, CheckCircle2, Save, Edit3, X, FileSpreadsheet, ChevronRight, ChevronLeft, Layers, FileMinus, FilePlus, ChevronDown, FolderOpen, Plus, Trash2, Settings, MoreHorizontal, Printer, RefreshCw } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { getLatestBOQ, saveProjectBOQ, BOQItem, BOQDocument } from '../lib/firebase/boq';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { read, utils, writeFile } from 'xlsx';

// Detailed Default Data Structure based on User Requirements
const DEFAULT_BOQ_DATA = [
  // DIV 3 – Concrete (3 Sections)
  { div: '03', sec: '033000', secName: 'Cast in Place Concrete', secNameAr: 'خرسانة مصبوبة في الموقع', items: [
    // Page 1 (Blinding & Screed)
    { code: 'A', desc: '75 mm Thick blinding under footings', descAr: 'خرسانة نظافة سماكة ٧٥ مم تحت القواعد', unit: 'm2', qty: 0 },
    { code: 'B', desc: '75 mm Thick blinding under ground beams', descAr: 'خرسانة نظافة سماكة ٧٥ مم تحت الشدادات الأرضية', unit: 'm2', qty: 0 },
    { code: 'C', desc: '75 mm Thick blinding under footings (External Wall)', descAr: 'خرسانة نظافة سماكة ٧٥ مم تحت القواعد (حائط خارجي)', unit: 'm3', qty: 0 },
    { code: 'D', desc: '50 mm Thick protective screed laid on waterproofing membrane under footings', descAr: 'طبقة حماية سكرييد ٥٠ مم فوق العازل تحت القواعد', unit: 'm2', qty: 0 },
    { code: 'E', desc: '50 mm Thick protective screed laid on waterproofing membrane under ground beams', descAr: 'طبقة حماية سكرييد ٥٠ مم فوق العازل تحت الشدادات', unit: 'm2', qty: 0 },
    { code: 'F', desc: '50 mm Thick protective screed laid on waterproofing membrane under footings (External Wall)', descAr: 'طبقة حماية سكرييد ٥٠ مم تحت القواعد (حائط خارجي)', unit: 'm2', qty: 0 },
    
    // Substructure Concrete
    { code: 'Sub-A', desc: 'Substructure: Isolated footings', descAr: 'الخرسانة التحتية: قواعد منفصلة', unit: 'm3', qty: 0 },
    { code: 'Sub-B', desc: 'Substructure: Ground beams', descAr: 'الخرسانة التحتية: شدادات أرضية', unit: 'm3', qty: 0 },
    { code: 'Sub-C', desc: 'Substructure: Columns necks', descAr: 'الخرسانة التحتية: رقاب الأعمدة', unit: 'm3', qty: 0 },
    { code: 'Sub-D', desc: 'Substructure: 200 mm Thick walls', descAr: 'الخرسانة التحتية: حوائط سماكة ٢٠٠ مم', unit: 'm2', qty: 0 },
    { code: 'Sub-E', desc: 'Substructure: 300 mm Thick shear walls', descAr: 'الخرسانة التحتية: حوائط قصية سماكة ٣٠٠ مم', unit: 'm3', qty: 0 },
    { code: 'Sub-F', desc: 'Substructure: 150 mm Thick slabs on grade', descAr: 'الخرسانة التحتية: بلاطات أرضية سماكة ١٥٠ مم', unit: 'm2', qty: 0 },
    { code: 'Sub-G', desc: 'Substructure: 200 mm Thick slabs on grade', descAr: 'الخرسانة التحتية: بلاطات أرضية سماكة ٢٠٠ مم', unit: 'm2', qty: 0 },
    { code: 'Sub-H', desc: 'Substructure: 300 mm Thick slabs on grade', descAr: 'الخرسانة التحتية: بلاطات أرضية سماكة ٣٠٠ مم', unit: 'm2', qty: 0 },
    { code: 'Sub-J', desc: 'Substructure: Step and planter upstands', descAr: 'الخرسانة التحتية: درجات وحواف أحواض زراعة', unit: 'm3', qty: 0 },

    // Superstructure Concrete
    { code: 'Sup-K', desc: 'Superstructure: Columns', descAr: 'الخرسانة العلوية: أعمدة', unit: 'm3', qty: 0 },
    { code: 'Sup-L', desc: 'Superstructure: Beams', descAr: 'الخرسانة العلوية: جسور', unit: 'm3', qty: 0 },
    { code: 'Sup-M', desc: 'Superstructure: Staircases including landing slabs', descAr: 'الخرسانة العلوية: سلالم وبسطات', unit: 'm3', qty: 0 },
    { code: 'Sup-N', desc: 'Superstructure: 150 mm Thick suspended slabs', descAr: 'الخرسانة العلوية: بلاطات معلقة سماكة ١٥٠ مم', unit: 'm2', qty: 0 },
    { code: 'Sup-P', desc: 'Superstructure: 200 mm Thick suspended slabs', descAr: 'الخرسانة العلوية: بلاطات معلقة سماكة ٢٠٠ مم', unit: 'm2', qty: 0 },
    { code: 'Sup-R', desc: 'Superstructure: 200 mm thick parapet walls inc. corbel', descAr: 'الخرسانة العلوية: حوائط تصوينة ٢٠٠ مم شاملة كورنيش', unit: 'm2', qty: 0 },
    { code: 'Sup-S', desc: 'Superstructure: 200 mm Thick shear walls', descAr: 'الخرسانة العلوية: حوائط قصية سماكة ٢٠٠ مم', unit: 'm2', qty: 0 },
    { code: 'Sup-T', desc: 'Superstructure: 300 mm Thick shear walls', descAr: 'الخرسانة العلوية: حوائط قصية سماكة ٣٠٠ مم', unit: 'm3', qty: 0 },
    { code: 'Sup-U', desc: 'Superstructure: Equipment base', descAr: 'الخرسانة العلوية: قواعد معدات', unit: 'm3', qty: 0 }
  ]},
  { div: '03', sec: '034100', secName: 'Precast Structural Concrete', secNameAr: 'خرسانة إنشائية مسبقة الصب', items: [
    { code: 'A', desc: '1600 x 500 x 200 mm Thick concrete planks', descAr: 'ألواح خرسانية مسبقة الصب سماكة ٢٠٠ مم (١٦٠٠ × ٥٠٠)', unit: 'No', qty: 0 },
    { code: 'B', desc: '1900 x 1100 x 200 mm Thick concrete planks', descAr: 'ألواح خرسانية مسبقة الصب سماكة ٢٠٠ مم (١٩٠٠ × ١١٠٠)', unit: 'No', qty: 0 },
    { code: 'C', desc: '2170 x 1030 x 200 mm Thick concrete planks', descAr: 'ألواح خرسانية مسبقة الصب سماكة ٢٠٠ مم (٢١٧٠ × ١٠٣٠)', unit: 'No', qty: 0 },
    { code: 'D', desc: '2380 x 560 x 200 mm Thick concrete planks', descAr: 'ألواح خرسانية مسبقة الصب سماكة ٢٠٠ مم (٢٣٨٠ × ٥٦٠)', unit: 'No', qty: 0 },
    { code: 'E', desc: '2700 x 1600 x 200 mm Thick concrete planks', descAr: 'ألواح خرسانية مسبقة الصب سماكة ٢٠٠ مم (٢٧٠٠ × ١٦٠٠)', unit: 'No', qty: 0 }
  ]},
  { div: '03', sec: '035300', secName: 'Concrete Toppings', secNameAr: 'طبقات الخرسانة العلوية', items: [
    { code: 'F', desc: '75-100 mm Thick screed (Electrical Rooms, etc.) with hardener (Type FL09)', descAr: 'طبقة سكرييد سماكة ٧٥-١٠٠ مم (غرف الكهرباء) مع مصلد (نوع FL09)', unit: 'm2', qty: 0 },
    { code: 'G', desc: '50 mm Thick screed laid under tiles floor (Type FL06 & FL07)', descAr: 'طبقة سكرييد سماكة ٥٠ مم تحت بلاط الأرضيات (نوع FL06 & FL07)', unit: 'm2', qty: 0 },
    { code: 'H', desc: '50 mm Thick screed laid under tiles floor (Type PA01)', descAr: 'طبقة سكرييد سماكة ٥٠ مم تحت بلاط الأرضيات (نوع PA01)', unit: 'm2', qty: 0 },
    { code: 'J', desc: '60 mm Thick screed laid under tiles floor (Type FL01, FL02 & FL04)', descAr: 'طبقة سكرييد سماكة ٦٠ مم تحت بلاط الأرضيات (نوع FL01, FL02 & FL04)', unit: 'm2', qty: 0 },
    { code: 'K', desc: '75-100 mm Thick screed (Mechanical Rooms, etc.) with hardener (Type FL08)', descAr: 'طبقة سكرييد سماكة ٧٥-١٠٠ مم (غرف الميكانيك) مع مصلد (نوع FL08)', unit: 'm2', qty: 0 }
  ]},

  // DIV 4 – Masonry (1 Section)
  { div: '04', sec: '042000', secName: 'Unit Masonry', secNameAr: 'أعمال الطابوق', items: [
    { code: 'A', desc: '100 mm Thick internal walls (Type W01)', descAr: 'حوائط داخلية سماكة ١٠٠ مم (نوع W01)', unit: 'm2', qty: 0 },
    { code: 'B', desc: '150 mm Thick internal walls (Type W02)', descAr: 'حوائط داخلية سماكة ١٥٠ مم (نوع W02)', unit: 'm2', qty: 0 },
    { code: 'C', desc: '200 mm Thick internal walls (Type W03)', descAr: 'حوائط داخلية سماكة ٢٠٠ مم (نوع W03)', unit: 'm2', qty: 0 },
    { code: 'D', desc: '200 mm Thick external walls', descAr: 'حوائط خارجية سماكة ٢٠٠ مم', unit: 'm2', qty: 0 },
    { code: 'E', desc: '300 mm Thick external walls', descAr: 'حوائط خارجية سماكة ٣٠٠ مم', unit: 'm2', qty: 0 },
    { code: 'F', desc: '300 mm Thick walls (Type W05)', descAr: 'حوائط سماكة ٣٠٠ مم (نوع W05)', unit: 'm2', qty: 0 }
  ]},

  // DIV 5 – Metals (2 Sections)
  { div: '05', sec: '055000', secName: 'Metal Fabrications', secNameAr: 'مشغولات معدنية', items: [
    { code: 'A', desc: '550 x 6600 mm High ladder including safety cage, finishes and painting', descAr: 'سلم بارتفاع ٥٥٠ × ٦٦٠٠ مم شامل قفص الحماية والتشطيب والدهان', unit: 'No', qty: 0 },
    { code: 'B', desc: '1200 x 1000 mm High steel entrance gate including hinges and locking system (Type D14)', descAr: 'بوابة مدخل حديد ١٢٠٠ × ١٠٠٠ مم شاملة المفصلات ونظام القفل (نوع D14)', unit: 'No', qty: 0 }
  ]},
  { div: '05', sec: '055213', secName: 'Pipe and Tube Railings', secNameAr: 'درابزينات ومواسير', items: [
    { code: 'C', desc: '900 mm High from finished floor level balustrade comprising 50 mm diameter balusters, 50 mm diameter top wooden handrails, 50 mm diameter bottom rail and 15 mm vertical rails (For Stairs)', descAr: 'درابزين بارتفاع ٩٠٠ مم (للدرج) يشمل قوائم ودرابزين علوي وسفلي وسكك رأسية', unit: 'm', qty: 0 },
    { code: 'D', desc: '1100 mm High from finished floor level balustrade comprising 50 mm diameter balusters, 50 mm diameter top and bottom rail and 15 mm vertical rails (For Balcony)', descAr: 'درابزين بارتفاع ١١٠٠ مم (للبلكونة) يشمل قوائم ودرابزين علوي وسفلي وسكك رأسية', unit: 'm', qty: 0 }
  ]},
  
  // DIV 6 – Wood (1 Section)
  { div: '06', sec: '064023', secName: 'Interior Architectural Woodwork', secNameAr: 'نجارة معمارية داخلية', items: [
    { code: 'A', desc: '3500 x 3000 mm Size overall', descAr: 'وحدة نجارة بمقاس كلي ٣٥٠٠ × ٣٠٠٠ مم', unit: 'No', qty: 0 },
    { code: 'B', desc: '930 x 3000 mm Size overall', descAr: 'وحدة نجارة بمقاس كلي ٩٣٠ × ٣٠٠٠ مم', unit: 'No', qty: 0 }
  ]},

  // DIV 7 – Thermal & Moisture Protection (5 Sections)
  { div: '07', sec: '071353', secName: 'Elastomeric Sheet Waterproofing', secNameAr: 'عزل مائي شرائح مطاطية', items: [
    { code: 'A', desc: 'To horizontal surfaces of blinding concrete, including triangular fillets', descAr: 'للأسطح الأفقية للخرسانة العادية، يشمل الزوايا المثلثة', unit: 'm2', qty: 0 },
    { code: 'B', desc: 'To horizontal surfaces of blinding concrete of ground beams, including triangular fillets', descAr: 'للأسطح الأفقية للخرسانة العادية للجسور الأرضية، يشمل الزوايا', unit: 'm2', qty: 0 },
    { code: 'C', desc: 'To vertical faces of foundations', descAr: 'للأسطح الرأسية للقواعد', unit: 'm2', qty: 0 },
    { code: 'D', desc: 'To vertical face of ground beams', descAr: 'للأسطح الرأسية للجسور الأرضية', unit: 'm2', qty: 0 },
    { code: 'E', desc: 'Polyethylene sheet to receive slab on grade', descAr: 'طبقة بولي إيثيلين لاستقبال البلاطة الأرضية', unit: 'm2', qty: 0 },
    { code: 'F', desc: 'Under wet areas', descAr: 'تحت المناطق الرطبة', unit: 'm2', qty: 0 }
  ]},
  { div: '07', sec: '071416', secName: 'Cold Fluid Applied Waterproofing', secNameAr: 'عزل مائي سائل بارد', items: [
    { code: 'A', desc: 'Fluid waterproofing coating for general areas', descAr: 'دهان عزل مائي للمناطق العامة', unit: 'm2', qty: 0 }
  ]},
  { div: '07', sec: '072100', secName: 'Thermal Insulation', secNameAr: 'العزل الحراري', items: [
    { code: 'A', desc: '50 mm Thick, inside shafts', descAr: 'عزل سماكة ٥٠ مم داخل المناور', unit: 'm2', qty: 0 },
    { code: 'B', desc: '50-150 mm Thick bed laid to falls and cross falls to receive cement and sand screed (Type RF01)', descAr: 'طبقة خرسانة رغوية ٥٠-١٥٠ مم للميول (نوع RF01)', unit: 'm2', qty: 0 },
    { code: 'C', desc: '20 mm Thick screed laid over foam concrete bed to receive waterproofing (Type RF01)', descAr: 'طبقة مساح ٢٠ مم فوق الخرسانة الرغوية (نوع RF01)', unit: 'm2', qty: 0 },
    { code: 'D', desc: '50 x 50 mm Triangular fillets (Type RF01)', descAr: 'زوايا مثلثة ٥٠ × ٥٠ مم (نوع RF01)', unit: 'm', qty: 0 },
    { code: 'E', desc: '100 mm Thick laid horizontal over waterproofing membrane (Type RF01)', descAr: 'ألواح عزل سماكة ١٠٠ مم فوق العازل (نوع RF01)', unit: 'm2', qty: 0 },
    { code: 'F', desc: '600 x 600 x 50 mm Thick (Type RF01)', descAr: 'بلاط أسطح ٦٠٠ × ٦٠٠ × ٥٠ مم (نوع RF01)', unit: 'm2', qty: 0 },
    { code: 'G', desc: '150 x 150 x 50 mm Thick "L" shape skirtings', descAr: 'نعلات على شكل حرف L مقاس ١٥٠ × ١٥٠ × ٥٠ مم', unit: 'm', qty: 0 }
  ]},
  { div: '07', sec: '075323', secName: 'Ethylene Propylene Diene Monomer (Epdm) Roofing', secNameAr: 'نظام عزل أسطح EPDM', items: [
    { code: 'A', desc: 'To horizontal surfaces of slab, including dressing over at ends (Type RF01)', descAr: 'للأسطح الأفقية للبلاطة، يشمل الأطراف (نوع RF01)', unit: 'm2', qty: 0 },
    { code: 'B', desc: 'To vertical surfaces, including protection board (Type RF01)', descAr: 'للأسطح الرأسية، يشمل ألواح الحماية (نوع RF01)', unit: 'm2', qty: 0 },
    { code: 'C', desc: 'Polypropylene nylon mesh laid on roof insulation (Type RF01)', descAr: 'شبك نايلون بولي بروبلين فوق العازل (نوع RF01)', unit: 'm2', qty: 0 },
    { code: 'D', desc: 'UV resistant waterproofing membrane with reflective paint', descAr: 'غشاء عزل مقاوم للأشعة فوق البنفسجية مع دهان عاكس', unit: 'm2', qty: 0 }
  ]},
  { div: '07', sec: '079200', secName: 'Joint Sealants', secNameAr: 'مواد ختم الفواصل', items: [
    { code: 'E', desc: '20 mm Thick x 150 mm high joint filler in isolation joint', descAr: 'حشو فواصل ٢٠ × ١٥٠ مم في فواصل العزل', unit: 'm', qty: 0 },
    { code: 'F', desc: 'Point edge of 20 mm isolating joint', descAr: 'ختم حافة فاصل العزل ٢٠ مم', unit: 'm', qty: 0 }
  ]},

  // DIV 8 – Openings (7 Sections) - UPDATED AS REQUESTED
  { div: '08', sec: '081113', secName: 'Hollow Metal Doors and Frames', secNameAr: 'أبواب وإطارات معدنية مجوفة', items: [
    { code: 'A', desc: '1000 x 2400 mm Overall single door (Type D1)', descAr: 'باب معدني مفرد ١٠٠٠ × ٢٤٠٠ مم (نوع D1)', unit: 'No', qty: 0 },
    { code: 'B', desc: '900 x 2200 mm Overall single door (Type D3)', descAr: 'باب معدني مفرد ٩٠٠ × ٢٢٠٠ مم (نوع D3)', unit: 'No', qty: 0 },
    { code: 'C', desc: '800 x 2200 mm Overall single door (Type D8)', descAr: 'باب معدني مفرد ٨٠٠ × ٢٢٠٠ مم (نوع D8)', unit: 'No', qty: 0 },
    { code: 'D', desc: '1000 x 2200 mm Overall single door (Type D4)', descAr: 'باب معدني مفرد ١٠٠٠ × ٢٢٠٠ مم (نوع D4)', unit: 'No', qty: 0 }
  ]},
  { div: '08', sec: '081416', secName: 'Flush Wood Doors', secNameAr: 'أبواب خشبية متساوية السطح', items: [
    { code: 'A', desc: '1000 x 2200 mm Overall single door (Type D5)', descAr: 'باب خشبي مفرد ١٠٠٠ × ٢٢٠٠ مم (نوع D5)', unit: 'No', qty: 0 },
    { code: 'B', desc: '800 x 2200 mm Overall single door (Type D7)', descAr: 'باب خشبي مفرد ٨٠٠ × ٢٢٠٠ مم (نوع D7)', unit: 'No', qty: 0 },
    { code: 'C', desc: '900 x 2200 mm Overall single door (Type D12)', descAr: 'باب خشبي مفرد ٩٠٠ × ٢٢٠٠ مم (نوع D12)', unit: 'No', qty: 0 }
  ]},
  { div: '08', sec: '083213', secName: 'Sliding Aluminum-Framed Glass Doors', secNameAr: 'أبواب ألمنيوم زجاجية منزلقة', items: [
    { code: 'E', desc: '1500 x 2200 mm Overall double sliding door (Type D6)', descAr: 'باب سحاب مزدوج ١٥٠٠ × ٢٢٠٠ مم (نوع D6)', unit: 'No', qty: 0 },
    { code: 'F', desc: '2450 x 2200 mm Overall double sliding door (Type D9)', descAr: 'باب سحاب مزدوج ٢٤٥٠ × ٢٢٠٠ مم (نوع D9)', unit: 'No', qty: 0 }
  ]},
  { div: '08', sec: '083800', secName: 'Special Doors', secNameAr: 'أبواب خاصة', items: [
    { code: 'J', desc: '2090 x 1960 mm Overall', descAr: 'باب خاص ٢٠٩٠ × ١٩٦٠ مم', unit: 'No', qty: 0 }
  ]},
  { div: '08', sec: '085113', secName: 'Aluminum Windows', secNameAr: 'شبابيك ألمنيوم', items: [
    { code: 'D', desc: '900 x 3000 mm Overall (Type W1)', descAr: 'شباك ألمنيوم ٩٠٠ × ٣٠٠٠ مم (نوع W1)', unit: 'No', qty: 0 },
    { code: 'E', desc: '900 x 1500 mm Overall (Type W2)', descAr: 'شباك ألمنيوم ٩٠٠ × ١٥٠٠ مم (نوع W2)', unit: 'No', qty: 0 },
    { code: 'F', desc: '2400 x 600 mm Overall (Type W3)', descAr: 'شباك ألمنيوم ٢٤٠٠ × ٦٠٠ مم (نوع W3)', unit: 'No', qty: 0 },
    { code: 'G', desc: '800/2440 x 2400/1200 mm Overall (Type W5)', descAr: 'شباك ألمنيوم مركب (نوع W5)', unit: 'No', qty: 0 },
    { code: 'H', desc: '3040 x 1200 mm Overall (Type W6)', descAr: 'شباك ألمنيوم ٣٠٤٠ × ١٢٠٠ مم (نوع W6)', unit: 'No', qty: 0 }
  ]},
  { div: '08', sec: '086200', secName: 'Unit Skylights', secNameAr: 'سواتر سماوية (سكاي لايت)', items: [
    { code: 'A', desc: '800 x 1000 mm', descAr: 'سكاي لايت ٨٠٠ × ١٠٠٠ مم', unit: 'No', qty: 0 },
    { code: 'B', desc: '1800 x 1000 mm', descAr: 'سكاي لايت ١٨٠٠ × ١٠٠٠ مم', unit: 'No', qty: 0 }
  ]},
  { div: '08', sec: '088300', secName: 'Mirrors', secNameAr: 'مرايا', items: [
    { code: 'A', desc: '600 x 900 mm Polished edge mirror', descAr: 'مرآة ٦٠٠ × ٩٠٠ مم حواف مصقولة', unit: 'No', qty: 0 },
    { code: 'B', desc: '1200 x 900 mm Polished edge mirror', descAr: 'مرآة ١٢٠٠ × ٩٠٠ مم حواف مصقولة', unit: 'No', qty: 0 }
  ]},

  // DIV 9 – Finishes (6 Sections)
  { div: '09', sec: '092400', secName: 'Cement Plastering', secNameAr: 'المساح الأسمنتي', items: [
    { code: 'A', desc: 'Interior Plaster 20mm', descAr: 'مساح داخلي ٢٠ مم', unit: 'm2' }
  ]},
  { div: '09', sec: '092900', secName: 'Gypsum Board', secNameAr: 'ألواح الجبس', items: [
    { code: 'A', desc: 'False Ceiling', descAr: 'أسقف مستعارة', unit: 'm2' }
  ]},
  { div: '09', sec: '093013', secName: 'Ceramic Tiling', secNameAr: 'أعمال السيراميك', items: [
    { code: 'A', desc: 'Floor Tiles', descAr: 'سيراميك أرضيات', unit: 'm2' }
  ]},
  { div: '09', sec: '099113', secName: 'Exterior Painting', secNameAr: 'دهانات خارجية', items: [
    { code: 'A', desc: 'Textured Paint', descAr: 'صبغ خارجي تكسشر', unit: 'm2' }
  ]},
  { div: '09', sec: '099123', secName: 'Interior Painting', secNameAr: 'دهانات داخلية', items: [
    { code: 'A', desc: 'Emulsion Paint', descAr: 'صبغ داخلي', unit: 'm2' }
  ]},
  { div: '09', sec: '099600', secName: 'High-Performance Coatings', secNameAr: 'طلاءات عالية الأداء', items: [
    { code: 'A', desc: 'Epoxy Coating', descAr: 'أرضيات إيبوكسي', unit: 'm2' }
  ]},

  // DIV 10 – Specialties (2 Sections)
  { div: '10', sec: '102800', secName: 'Toilet, Bath And Laundry Accessories', secNameAr: 'إكسسوارات الحمامات والغسيل', items: [
    { code: 'A', desc: 'Paper Holder & Towel Rail', descAr: 'حامل ورق ومنشفة', unit: 'LS' }
  ]},
  { div: '10', sec: '107113', secName: 'Exterior Canopies And Sun Control Devices', secNameAr: 'مظلات خارجية وأنظمة التحكم بالشمس', items: [
    { code: 'A', desc: 'Car Shade', descAr: 'مظلات سيارات', unit: 'm2' }
  ]},

  // DIV 11 – Equipment (1 Section)
  { div: '11', sec: '113200', secName: 'Unit Kitchens', secNameAr: 'وحدات المطابخ', items: [
    { code: 'A', desc: 'Kitchen Cabinets', descAr: 'كابتات مطبخ', unit: 'm' }
  ]},

  // DIV 12 – Furnishings (1 Section)
  { div: '12', sec: '123661.13', secName: 'Cultured Marble Countertops', secNameAr: 'كاونترات رخام صناعي', items: [
    { code: 'A', desc: 'Vanity Countertop', descAr: 'كاونتر مغاسل', unit: 'm' }
  ]},

  // DIV 22 – Plumbing (13 Sections)
  { div: '22', sec: '220519', secName: 'Meter And Gages For Plumbing Piping', secNameAr: 'عدادات وقياسات السباكة', items: [{ code: 'A', desc: 'Water Meter', descAr: 'عداد مياه', unit: 'No' }] },
  { div: '22', sec: '220523', secName: 'General-Duty Valves For Plumbing Piping', secNameAr: 'محابس عامة للسباكة', items: [{ code: 'A', desc: 'Isolating Valves', descAr: 'محابس عزل', unit: 'No' }] },
  { div: '22', sec: '221116', secName: 'Domestic Water Piping', secNameAr: 'أنابيب المياه المنزلية', items: [{ code: 'A', desc: 'PPR Piping Network', descAr: 'شبكة تغذية PPR', unit: 'm' }] },
  { div: '22', sec: '221119', secName: 'Domestic Water Piping Specialites', secNameAr: 'ملحقات أنابيب المياه', items: [{ code: 'A', desc: 'Fittings & Accessories', descAr: 'وصلات وإكسسوارات', unit: 'LS' }] },
  { div: '22', sec: '221123', secName: 'Domestic Water Pumps', secNameAr: 'مضخات المياه المنزلية', items: [{ code: 'A', desc: 'Transfer Pump', descAr: 'مضخة نقل', unit: 'No' }] },
  { div: '22', sec: '221123.13', secName: 'Domestic Water Packaged Booster Pumps', secNameAr: 'مضخات تقوية المياه (بوستر)', items: [{ code: 'A', desc: 'Booster Pump Set', descAr: 'طقم بوستر', unit: 'Set' }] },
  { div: '22', sec: '221223', secName: 'Facility Indoor Potable Water Storage Tanks', secNameAr: 'خزانات مياه الشرب الداخلية', items: [{ code: 'A', desc: 'Roof Tank', descAr: 'خزان سطح', unit: 'No' }] },
  { div: '22', sec: '221316', secName: 'Sanitary Waste And Vent And Storm Drainage Piping', secNameAr: 'أنابيب الصرف الصحي والتهوية ومياه الأمطار', items: [{ code: 'A', desc: 'Drainage Pipes (UPVC)', descAr: 'أنابيب صرف UPVC', unit: 'm' }] },
  { div: '22', sec: '221319', secName: 'Sanitary Waste Piping Specialties', secNameAr: 'ملحقات أنابيب الصرف الصحي', items: [{ code: 'A', desc: 'Floor Drains', descAr: 'صفايات أرضية', unit: 'No' }] },
  { div: '22', sec: '221423', secName: 'Storm Drainage Piping Specialties', secNameAr: 'ملحقات أنابيب صرف الأمطار', items: [{ code: 'A', desc: 'Roof Rain Outlet', descAr: 'مزاريب مطر', unit: 'No' }] },
  { div: '22', sec: '223200', secName: 'Domestic Water Treatment Equipment', secNameAr: 'معدات معالجة المياه المنزلية', items: [{ code: 'A', desc: 'Central Filter', descAr: 'فلتر مركزي', unit: 'No' }] },
  { div: '22', sec: '223300', secName: 'Electric Domestic Water Heaters', secNameAr: 'سخانات المياه الكهربائية', items: [{ code: 'A', desc: 'Water Heater', descAr: 'سخان مياه', unit: 'No' }] },
  { div: '22', sec: '224000', secName: 'Plumbing Fixtures', secNameAr: 'القطع الصحية', items: [{ code: 'A', desc: 'WC & Washbasins', descAr: 'مراحيض ومغاسل', unit: 'No' }] },

  // DIV 23 – HVAC (12 Sections listed in content)
  { div: '23', sec: '230000', secName: 'General Requirements For Hvac Works', secNameAr: 'المتطلبات العامة لأعمال التكييف', items: [{ code: 'A', desc: 'Shop Drawings & Calcs', descAr: 'مخططات وحسابات', unit: 'LS' }] },
  { div: '23', sec: '230514', secName: 'Electrical Materials And Equipment', secNameAr: 'المواد والمعدات الكهربائية للتكييف', items: [{ code: 'A', desc: 'Isolators & Cabling', descAr: 'قواطع وكابلات', unit: 'LS' }] },
  { div: '23', sec: '230593', secName: 'Testing, Adjusting And Balancing For Hvac', secNameAr: 'الاختبار والضبط والموازنة للتكييف', items: [{ code: 'A', desc: 'TAB Works', descAr: 'أعمال الموازنة', unit: 'LS' }] },
  { div: '23', sec: '230713', secName: 'HVAC Duct Insulation', secNameAr: 'عزل دكت التكييف', items: [{ code: 'A', desc: 'Duct Insulation', descAr: 'عزل دكت', unit: 'm2' }] },
  { div: '23', sec: '233113', secName: 'Metal Duct', secNameAr: 'مجاري الهواء المعدنية', items: [{ code: 'A', desc: 'Galvanized Sheet Duct', descAr: 'دكت صاج مجلفن', unit: 'kg' }] },
  { div: '23', sec: '233300', secName: 'Air Duct Accessories', secNameAr: 'إكسسوارات الدكت', items: [{ code: 'A', desc: 'Dampers (VCD/FD)', descAr: 'مخمدات هواء وحريق', unit: 'No' }] },
  { div: '23', sec: '233600', secName: 'Air Terminal Units', secNameAr: 'وحدات طرفية للهواء', items: [{ code: 'A', desc: 'VAV Units', descAr: 'وحدات VAV', unit: 'No' }] },
  { div: '23', sec: '233416', secName: 'Axial HVAC Fans / Centrifugal Fans', secNameAr: 'مراوح محورية / طرد مركزي', items: [{ code: 'A', desc: 'Exhaust Fans', descAr: 'مراوح شفط', unit: 'No' }] },
  { div: '23', sec: '233713', secName: 'Diffusers, Registers And Grilles', secNameAr: 'مخارج الهواء والجريلات', items: [{ code: 'A', desc: 'Supply/Return Grilles', descAr: 'فتحات تكييف', unit: 'No' }] },
  { div: '23', sec: '238119', secName: 'Self Contained Air - Conditioner', secNameAr: 'وحدات تكييف مدمجة', items: [{ code: 'A', desc: 'Package Units', descAr: 'وحدات باكج', unit: 'No' }] },
  { div: '23', sec: '238126', secName: 'Split Direct Expansion System Air Conditioners', secNameAr: 'وحدات تكييف سبليت DX', items: [{ code: 'A', desc: 'Split Units', descAr: 'وحدات سبليت', unit: 'No' }] },
  { div: '23', sec: '238236', secName: 'Finned-Tube Radiation Heaters', secNameAr: 'سخانات إشعاعية ذات أنابيب مجنحة', items: [{ code: 'A', desc: 'Heaters', descAr: 'سخانات', unit: 'No' }] },

  // DIV 26 – Electrical (10 Sections)
  { div: '26', sec: '260500', secName: 'Basic Electrical Materials & Requirements', secNameAr: 'المواد والمتطلبات الكهربائية الأساسية', items: [{ code: 'A', desc: 'Conduits & Boxes', descAr: 'بايبات وعلب', unit: 'LS' }] },
  { div: '26', sec: '260519', secName: 'Low Voltage Power Conductors and Cables', secNameAr: 'موصلات وكابلات الضغط المنخفض', items: [{ code: 'A', desc: 'Wiring Cables', descAr: 'أسلاك وكابلات', unit: 'm' }] },
  { div: '26', sec: '260526', secName: 'Grounding and Bonding FOR ELECTRICAL SYSTEMS', secNameAr: 'التأريض والربط للأنظمة الكهربائية', items: [{ code: 'A', desc: 'Earthing System', descAr: 'نظام التأريض', unit: 'LS' }] },
  { div: '26', sec: '260536', secName: 'Cable Trays FOR ELECTRICAL SYSTEMS', secNameAr: 'حوامل الكابلات للأنظمة الكهربائية', items: [{ code: 'A', desc: 'Cable Trays', descAr: 'تري كابلات', unit: 'm' }] },
  { div: '26', sec: '260944', secName: 'Home Automation System', secNameAr: 'نظام أتمتة المنزل', items: [{ code: 'A', desc: 'Smart System Installation', descAr: 'تركيب النظام الذكي', unit: 'LS' }] },
  { div: '26', sec: '262413', secName: 'Switchboards, Panel Boards, Surge Protection & Breakers', secNameAr: 'لوحات التوزيع والقواطع والحماية', items: [{ code: 'A', desc: 'DB & SMDB Panels', descAr: 'لوحات توزيع رئيسية وفرعية', unit: 'No' }] },
  { div: '26', sec: '262726', secName: 'Wiring Devices & Raceways and Boxes', secNameAr: 'الأجهزة السلكية والمسارات والعلب', items: [{ code: 'A', desc: 'Switches & Sockets', descAr: 'مفاتيح وبرايز', unit: 'No' }] },
  { div: '26', sec: '263100', secName: 'PV Collectors', secNameAr: 'الألواح الشمسية', items: [{ code: 'A', desc: 'Solar Panels', descAr: 'ألواح طاقة شمسية', unit: 'No' }] },
  { div: '26', sec: '265100', secName: 'Lighting', secNameAr: 'الإضاءة', items: [{ code: 'A', desc: 'Light Fixtures', descAr: 'وحدات الإضاءة', unit: 'No' }] },
  { div: '26', sec: '260923', secName: 'Lighting Control Devices', secNameAr: 'أجهزة التحكم بالإضاءة', items: [{ code: 'A', desc: 'Dimmers & Sensors', descAr: 'مخفتات وحساسات', unit: 'No' }] },

  // DIV 27 – Communications (2 Sections)
  { div: '27', sec: '277400', secName: 'Structured Cabling Network & Home Automation System', secNameAr: 'شبكة الكابلات الهيكلية ونظام الأتمتة', items: [{ code: 'A', desc: 'Data & Phone Points', descAr: 'نقاط معلومات وهاتف', unit: 'No' }] },
  { div: '27', sec: '274131', secName: 'Master Antenna Television System', secNameAr: 'نظام الدش المركزي', items: [{ code: 'A', desc: 'MATV Points', descAr: 'نقاط تلفزيون', unit: 'No' }] },

  // DIV 31 – Earthwork (1 Section)
  { div: '31', sec: '312000', secName: 'Earth Moving', secNameAr: 'أعمال الحفر', items: [
    { code: 'A', desc: 'Site Excavation', descAr: 'حفر الموقع', unit: 'm3' }
  ]},

  // DIV 32 – Exterior Improvements (1 Section)
  { div: '32', sec: '321400', secName: 'Unit Paving', secNameAr: 'التبليط الخارجي', items: [
    { code: 'A', desc: 'Interlock Paving', descAr: 'بلاط متداخل (أنترلوك)', unit: 'm2' }
  ]}
];

// Standard 18 Divisions required by the user (Used for Summaries)
const STANDARD_DIVISIONS = [
  '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', 
  '22', '23', '26', '27', '31', '32'
];

const BudgetPlanner: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].budgeter;
  const [boq, setBoq] = useState<BOQDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<BOQItem[]>([]); 

  // Navigation
  const [activeTab, setActiveTab] = useState<'summary' | 'divisions' | 'oi' | 'tas'>('summary');
  const [selectedDivision, setSelectedDivision] = useState<string>('03');
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  // Section Management State
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [sectionMode, setSectionMode] = useState<'create' | 'edit'>('create');
  const [sectionForm, setSectionForm] = useState({ code: '', nameEn: '', nameAr: '' });

  // Settings Menu
  const [showSettings, setShowSettings] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchBOQ();
      } else {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  // When division changes, default to the first available section in that division
  useEffect(() => {
    if (activeTab === 'divisions' && items.length > 0) {
      const divItems = items.filter(i => i.divisionNumber === selectedDivision && i.type === 'division');
      if (divItems.length > 0) {
        const sections = Array.from(new Set(divItems.map(i => i.sectionCode || 'General')));
        // Sort sections numerically
        sections.sort(); 
        setSelectedSection(sections[0]);
      } else {
        setSelectedSection(null);
      }
    }
  }, [selectedDivision, activeTab, items]);

  const fetchBOQ = async () => {
    setLoading(true);
    const data = await getLatestBOQ();
    if (data) {
      setBoq(data);
      if (data.items) {
        setItems(JSON.parse(JSON.stringify(data.items)));
      }
    } else {
      // Auto-initialize standard structure if no BOQ exists
      await initializeDefaultBOQ();
    }
    setLoading(false);
  };

  const initializeDefaultBOQ = async () => {
    if (!auth.currentUser) return;
    
    const defaultItems: BOQItem[] = [];
    let idCounter = 1;

    // 1. Populate Standard Divisions from Detailed Data
    DEFAULT_BOQ_DATA.forEach(entry => {
      // Get Division Name from Dictionary
      const divName = (dictionaries['en'].budgeter.divNames as any)[entry.div] || `Division ${entry.div}`;
      
      entry.items.forEach(item => {
        defaultItems.push({
          id: `init-${idCounter++}`,
          type: 'division',
          divisionNumber: entry.div,
          divisionName: divName,
          sectionCode: entry.sec,
          sectionName: entry.secName,
          sectionNameAr: entry.secNameAr,
          itemCode: item.code,
          desc_en: item.desc,
          desc_ar: item.descAr,
          qty: (item as any).qty || 0, // Use defined qty or default to 0
          unit: item.unit,
          rate: 0
        });
      });
    });

    // 2. Ensure all Standard Divisions exist even if empty in detailed data
    // (This acts as a fallback to ensure the Division Tab appears even if we didn't add specific items for it above)
    STANDARD_DIVISIONS.forEach(divNum => {
      const exists = defaultItems.some(i => i.divisionNumber === divNum);
      if (!exists) {
         defaultItems.push({
          id: `init-${idCounter++}`,
          type: 'division',
          divisionNumber: divNum,
          divisionName: (dictionaries['en'].budgeter.divNames as any)[divNum],
          sectionCode: `${divNum}0000`,
          sectionName: 'General Requirements',
          sectionNameAr: 'متطلبات عامة',
          itemCode: 'A',
          desc_en: 'General Allowances',
          desc_ar: 'مخصصات عامة',
          qty: 0,
          unit: 'LS',
          rate: 0
        });
      }
    });

    // 3. OI
    defaultItems.push({
      id: `init-${idCounter++}`,
      type: 'oi',
      divisionNumber: 'OI',
      divisionName: 'Optional Items',
      itemCode: 'OI-1',
      desc_en: 'Optional Item 1',
      desc_ar: 'بند اختياري ١',
      qty: 0,
      unit: 'LS',
      rate: 0
    });

    // 4. TAS
    defaultItems.push({
      id: `init-${idCounter++}`,
      type: 'tas',
      divisionNumber: 'TAS',
      divisionName: 'Tender Adjustment',
      itemCode: 'TAS-1',
      desc_en: 'Adjustment 1',
      desc_ar: 'تعديل ١',
      qty: 0,
      unit: 'LS',
      rate: 0
    });

    const newBOQ = {
      uid: auth.currentUser.uid,
      designSessionId: 'auto-init',
      totalEstimate: 0,
      items: defaultItems,
      createdAt: new Date()
    };

    const docId = await saveProjectBOQ(newBOQ);
    setBoq({ ...newBOQ, id: docId });
    setItems(defaultItems);
  };

  const handleResetDefaults = async () => {
    const confirmMsg = locale === 'en' 
      ? "Clear all figures? This sets Quantity and Rate to 0 for all items." 
      : "هل أنت متأكد من تصفير جميع الأرقام؟";
      
    if(!confirm(confirmMsg)) return;
    
    setShowSettings(false); 
    // Do not set global loading to true to keep UI visible

    try {
      const resetItems = items.map(item => ({
        ...item,
        qty: 0,
        rate: 0
      }));

      // 1. Optimistic Update
      setItems(resetItems);
      setBoq(prev => prev ? ({ ...prev, items: resetItems, totalEstimate: 0 }) : null);

      // 2. Persist to Firestore
      if (boq?.id) {
        const boqRef = doc(db, 'projectBOQs', boq.id);
        await updateDoc(boqRef, { 
          items: resetItems, 
          totalEstimate: 0 
        });
      }
    } catch (error) {
      console.error("Reset failed:", error);
      alert(locale === 'en' ? "Failed to save changes." : "فشل الحفظ.");
      fetchBOQ(); // Revert on error
    }
  };

  const handleDownloadTemplate = () => {
    const wb = utils.book_new();
    
    // Group items by Division for separate sheets
    const divisions: Record<string, typeof DEFAULT_BOQ_DATA> = {};
    DEFAULT_BOQ_DATA.forEach(section => {
      if (!divisions[section.div]) divisions[section.div] = [];
      divisions[section.div].push(section);
    });

    // Sort division keys
    Object.keys(divisions).sort().forEach(divNum => {
      const sections = divisions[divNum];
      const sheetData: any[][] = [];
      
      // Add Headers Row
      sheetData.push(['Item Ref', 'Description', 'Qty', 'Unit', 'Rate', 'Total']);

      sections.forEach(sec => {
        // Add Section Header Row (Simulating how parser detects sections)
        // Parser expects: Code in col 0, Description in col 1, empty Qty
        sheetData.push([
          sec.sec, 
          locale === 'en' ? sec.secName : sec.secNameAr, 
          '', '', '', ''
        ]);

        // Add Items
        sec.items.forEach(item => {
          sheetData.push([
            item.code,
            locale === 'en' ? item.desc : item.descAr,
            item.qty || 0, // Default qty is 0, user fills this
            item.unit,
            0, // Default rate is 0
            0  // Default total
          ]);
        });
        // Add spacing row
        sheetData.push([]);
      });

      const ws = utils.aoa_to_sheet(sheetData);
      // Set column widths
      ws['!cols'] = [{ wch: 15 }, { wch: 60 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 12 }];
      
      utils.book_append_sheet(wb, ws, `Div ${divNum}`);
    });

    writeFile(wb, "Banaa360_Starter_BOQ.xlsx");
  };

  // --- Logic ---
  const getItemsByType = (type: 'division' | 'oi' | 'tas') => items.filter(i => i.type === type);
  
  const calculateTotal = (subset: BOQItem[]) => subset.reduce((acc, item) => acc + (item.qty * item.rate), 0);

  const divisionsList = useMemo(() => {
    // Force the use of STANDARD_DIVISIONS for the list, filling names from dictionary
    return STANDARD_DIVISIONS.map(dNum => ({
      num: dNum,
      name: (t.divNames as any)[dNum]
    }));
  }, [locale]);

  // Get Sections for current selected Division
  const currentSections = useMemo(() => {
    const divItems = items.filter(i => i.divisionNumber === selectedDivision && i.type === 'division');
    const uniqueCodes = Array.from(new Set(divItems.map(i => i.sectionCode || '')));
    return uniqueCodes.filter(c => c).sort().map(code => {
      const item = divItems.find(i => i.sectionCode === code);
      return {
        code,
        name: locale === 'en' ? item?.sectionName : (item?.sectionNameAr || item?.sectionName)
      };
    });
  }, [items, selectedDivision, locale]);

  const grandTotal = useMemo(() => {
    const divTotal = calculateTotal(getItemsByType('division'));
    const oiTotal = calculateTotal(getItemsByType('oi'));
    const tasTotal = calculateTotal(getItemsByType('tas'));
    return divTotal + oiTotal + tasTotal;
  }, [items]);

  const formatCurrency = (val: number) => val.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

  // --- Printing Logic ---
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return alert('Please allow popups to print');

    let contentHtml = '';

    // --- 0. Summary Page ---
    contentHtml += `<div class="div-header" style="background: #000; color: #fff; margin-top: 0;">${t.tabs.summary}</div>`;
    contentHtml += `
      <table>
        <thead>
          <tr>
            <th width="10%">${t.summaryTable.page}</th>
            <th width="10%">${t.summaryTable.div}</th>
            <th width="60%">${t.summaryTable.title}</th>
            <th width="20%" style="text-align: right">${t.summaryTable.amount}</th>
          </tr>
        </thead>
        <tbody>
    `;

    divisionsList.forEach(div => {
      const total = calculateTotal(items.filter(i => i.divisionNumber === div.num && i.type === 'division'));
      contentHtml += `
        <tr>
          <td>P-${div.num}</td>
          <td>${div.num}</td>
          <td>${div.name}</td>
          <td class="amount">${formatCurrency(total)}</td>
        </tr>
      `;
    });

    const oiTotal = calculateTotal(getItemsByType('oi'));
    contentHtml += `
      <tr>
        <td>P-OI</td>
        <td>OI</td>
        <td>${t.tabs.oi}</td>
        <td class="amount">${formatCurrency(oiTotal)}</td>
      </tr>
    `;

    const tasTotal = calculateTotal(getItemsByType('tas'));
    contentHtml += `
      <tr>
        <td>P-TAS</td>
        <td>TAS</td>
        <td>${t.tabs.tas}</td>
        <td class="amount">${formatCurrency(tasTotal)}</td>
      </tr>
    `;

    contentHtml += `
          <tr style="background: #f3f4f6; font-weight: 900;">
            <td colspan="3" style="text-align: right; text-transform: uppercase;">${t.totalBudget}</td>
            <td class="amount">${formatCurrency(grandTotal)}</td>
          </tr>
        </tbody>
      </table>
      <div style="page-break-after: always;"></div>
    `;

    // 1. Divisions
    divisionsList.forEach(div => {
      contentHtml += `<div class="div-header">Division ${div.num} - ${div.name}</div>`;
      const divItems = items.filter(i => i.divisionNumber === div.num && i.type === 'division');
      const sections = Array.from(new Set(divItems.map(i => i.sectionCode || 'General'))).sort();
      sections.forEach(secCode => {
        const secItems = divItems.filter(i => (i.sectionCode || 'General') === secCode);
        const secName = secItems[0]?.sectionName || secCode;
        const secNameAr = secItems[0]?.sectionNameAr || secName;
        
        contentHtml += `<div class="sec-header">${secCode} - ${locale === 'en' ? secName : secNameAr}</div>`;
        contentHtml += `
          <table>
            <thead>
              <tr>
                <th width="5%">#</th>
                <th width="55%">Description</th>
                <th width="10%" style="text-align: center">Qty</th>
                <th width="10%" style="text-align: center">Unit</th>
                <th width="10%" style="text-align: right">Rate</th>
                <th width="10%" style="text-align: right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${secItems.map(item => `
                <tr>
                  <td>${item.itemCode}</td>
                  <td>${locale === 'en' ? item.desc_en : item.desc_ar}</td>
                  <td style="text-align: center">${item.qty}</td>
                  <td style="text-align: center">${item.unit}</td>
                  <td style="text-align: right">${item.rate.toFixed(3)}</td>
                  <td class="amount">${(item.qty * item.rate).toFixed(3)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      });
    });

    // 2. OI & TAS Logic similar...

    // HTML Template
    const docHtml = `
      <!DOCTYPE html>
      <html dir="${locale === 'ar' ? 'rtl' : 'ltr'}">
        <head>
          <title>BOQ Report - Bana'a 360</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #111; max-width: 210mm; margin: 0 auto; }
            h1 { font-size: 24px; font-weight: 900; margin-bottom: 5px; color: #111; }
            .meta { color: #666; font-size: 12px; margin-bottom: 40px; border-bottom: 2px solid #eee; padding-bottom: 20px; display: flex; justify-content: space-between; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 11px; page-break-inside: avoid; }
            th { text-align: ${locale === 'ar' ? 'right' : 'left'}; background: #f8f9fa; font-weight: 800; padding: 8px; border-bottom: 2px solid #ddd; text-transform: uppercase; letter-spacing: 0.5px; color: #4b5563; }
            td { padding: 8px; border-bottom: 1px solid #eee; vertical-align: top; color: #1f2937; }
            .amount { text-align: right; font-family: 'Courier New', monospace; font-weight: bold; color: #000; }
            .div-header { background: #1f2937; color: #fff; padding: 8px 12px; font-weight: 900; margin-top: 30px; margin-bottom: 10px; font-size: 14px; border-radius: 6px; -webkit-print-color-adjust: exact; print-color-adjust: exact; page-break-after: avoid; }
            .sec-header { background: #f3f4f6; color: #374151; padding: 6px 12px; font-weight: 700; margin-top: 15px; margin-bottom: 5px; font-size: 12px; border-${locale === 'ar' ? 'right' : 'left'}: 4px solid #2563eb; -webkit-print-color-adjust: exact; print-color-adjust: exact; page-break-after: avoid; }
            .total-box { margin-top: 40px; text-align: right; border-top: 3px solid #000; padding-top: 20px; page-break-inside: avoid; }
            .grand-total { font-size: 28px; font-weight: 900; color: #2563eb; }
            .footer { margin-top: 50px; text-align: center; font-size: 10px; color: #9ca3af; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <h1>${locale === 'en' ? 'Bill of Quantities' : 'جدول الكميات والمواصفات'}</h1>
              <p style="margin: 0; font-weight: bold; color: #6b7280;">Bana'a 360 Platform</p>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 32px; font-weight: 900;">${formatCurrency(grandTotal)} <span style="font-size: 14px; color: #6b7280;">KWD</span></div>
            </div>
          </div>
          
          <div class="meta">
            <span>Generated: ${new Date().toLocaleDateString()}</span>
            <span>Project Ref: ${boq?.id?.slice(0,8).toUpperCase()}</span>
          </div>
          
          ${contentHtml}

          <div class="total-box">
            <div style="font-size: 12px; font-weight: bold; text-transform: uppercase; color: #6b7280; margin-bottom: 5px;">Grand Total Summary</div>
            <div class="grand-total">${formatCurrency(grandTotal)} KWD</div>
          </div>

          <div class="footer">
            Generated by Bana'a 360 AI Engine • Values are estimates based on market rates.
          </div>
          
          <script>
            window.onload = () => { setTimeout(() => { window.print(); window.close(); }, 500); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(docHtml);
    printWindow.document.close();
  };

  // --- CRUD Handlers ---
  const handleUpdateItem = (id: string, field: keyof BOQItem, value: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        if (field === 'qty' || field === 'rate') {
           const numVal = parseFloat(value);
           if (isNaN(numVal)) return item;
           return { ...item, [field]: numVal };
        }
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleAddItem = () => {
    if (!selectedSection) return;
    const currentDiv = divisionsList.find(d => d.num === selectedDivision);
    const sample = items.find(i => i.sectionCode === selectedSection);

    const newItem: BOQItem = {
      id: `new-${Date.now()}`,
      type: 'division',
      divisionNumber: selectedDivision,
      divisionName: currentDiv?.name || '',
      sectionCode: selectedSection,
      sectionName: sample?.sectionName || 'New Section',
      sectionNameAr: sample?.sectionNameAr || 'قسم جديد',
      itemCode: String.fromCharCode(65 + (items.filter(i => i.sectionCode === selectedSection).length % 26)),
      desc_en: 'New Item Description',
      desc_ar: 'وصف البند الجديد',
      qty: 1,
      unit: 'No',
      rate: 0
    };
    setItems([...items, newItem]);
    setIsEditing(true);
  };

  const handleDeleteItem = (id: string) => {
    if (confirm(locale === 'en' ? 'Delete this item?' : 'حذف هذا البند؟')) {
      setItems(items.filter(i => i.id !== id));
    }
  };

  const openCreateSection = () => {
    setSectionMode('create');
    setSectionForm({ code: '', nameEn: '', nameAr: '' });
    setShowSectionModal(true);
  };

  const openEditSection = () => {
    if (!selectedSection) return;
    const sample = items.find(i => i.sectionCode === selectedSection);
    setSectionMode('edit');
    setSectionForm({ 
      code: selectedSection, 
      nameEn: sample?.sectionName || '', 
      nameAr: sample?.sectionNameAr || '' 
    });
    setShowSectionModal(true);
  };

  const handleDeleteSection = () => {
    if (!selectedSection) return;
    if (confirm(t.sectionModal.deleteConfirm)) {
      const newItems = items.filter(i => i.sectionCode !== selectedSection);
      setItems(newItems);
      setSelectedSection(null);
      setShowSectionModal(false); // Close modal if open
    }
  };

  const handleSaveSection = () => {
    if (!sectionForm.code || !sectionForm.nameEn) return;

    if (sectionMode === 'create') {
      const currentDiv = divisionsList.find(d => d.num === selectedDivision);
      const newItem: BOQItem = {
        id: `init-${Date.now()}`,
        type: 'division',
        divisionNumber: selectedDivision,
        divisionName: currentDiv?.name || '',
        sectionCode: sectionForm.code,
        sectionName: sectionForm.nameEn,
        sectionNameAr: sectionForm.nameAr || sectionForm.nameEn,
        itemCode: 'A',
        desc_en: 'Initial Item',
        desc_ar: 'بند أولي',
        qty: 0,
        unit: 'LS',
        rate: 0
      };
      setItems([...items, newItem]);
      setSelectedSection(sectionForm.code);
    } else {
      const newItems = items.map(i => {
        if (i.sectionCode === selectedSection) {
          return { 
            ...i, 
            sectionCode: sectionForm.code, 
            sectionName: sectionForm.nameEn,
            sectionNameAr: sectionForm.nameAr
          };
        }
        return i;
      });
      setItems(newItems);
      setSelectedSection(sectionForm.code);
    }
    setShowSectionModal(false);
  };

  const handleSaveChanges = async () => {
    if (!boq?.id) return;
    setSaving(true);
    try {
      const boqRef = doc(db, 'projectBOQs', boq.id);
      await updateDoc(boqRef, { items, totalEstimate: grandTotal });
      setBoq({ ...boq, items, totalEstimate: grandTotal });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Same Excel Parsing Logic
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!auth.currentUser) return alert(locale === 'en' ? "Please log in." : "يرجى تسجيل الدخول.");
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = read(bstr, { type: 'binary' });
        const mockItems: BOQItem[] = [];
        let idCounter = 1;

        wb.SheetNames.forEach(sheetName => {
            const ws = wb.Sheets[sheetName];
            const rawData = utils.sheet_to_json(ws, { header: 1 });
            
            let sheetDivNum = '03'; 
            let sheetDivName = sheetName;
            
            const divMatch = sheetName.match(/(\d+)/);
            if(divMatch) {
               sheetDivNum = divMatch[0].padStart(2, '0');
               sheetDivName = sheetName.replace(divMatch[0], '').trim() || sheetName;
            }

            let currentDiv = { num: sheetDivNum, name: sheetDivName };
            let currentSection = { code: sheetDivNum + '0000', name: sheetDivName, nameAr: sheetDivName };

            let descIdx = 1, qtyIdx = 2, unitIdx = 3, rateIdx = 4, refIdx = 0, headerFound = false;
            for(let i=0; i<Math.min(rawData.length, 25); i++) {
                const row: any = rawData[i];
                if(!row) continue;
                const rowStr = row.join(' ').toLowerCase();
                if(rowStr.includes('description') || rowStr.includes('particulars') || rowStr.includes('item')) {
                    headerFound = true;
                    row.forEach((cell: any, idx: number) => {
                        const c = String(cell).toLowerCase();
                        if(c.includes('desc') || c.includes('particular')) descIdx = idx;
                        else if(c.includes('qty') || c.includes('quantity')) qtyIdx = idx;
                        else if(c.includes('unit')) unitIdx = idx;
                        else if(c.includes('rate') || c.includes('price')) rateIdx = idx;
                        else if(c.includes('item') || c.includes('ref') || c.includes('no')) refIdx = idx;
                    });
                    break;
                }
            }

            rawData.forEach((row: any, index) => {
                if (!row || row.length === 0) return;
                if(headerFound && String(row[descIdx]||'').toLowerCase().includes('description')) return;

                const colRef = String(row[refIdx] || '').trim();
                const colDesc = String(row[descIdx] || '').trim();
                if(!colDesc) return; 

                if (colDesc.toUpperCase().startsWith('DIVISION') || (colRef.length === 2 && !isNaN(Number(colRef)) && !colDesc.includes(' '))) {
                    const num = colRef || colDesc.match(/\d+/)?.[0] || '03';
                    const name = colDesc.replace(/DIVISION\s+\d+\s*[-:]?/i, '').trim() || 'General';
                    currentDiv = { num: num.padStart(2, '0'), name };
                    return;
                }

                if (colRef.length >= 5 && !isNaN(Number(colRef.replace(/\D/g,''))) && !row[qtyIdx]) {
                    currentSection = { code: colRef, name: colDesc, nameAr: colDesc };
                    return;
                }

                const qty = parseFloat(row[qtyIdx]);
                const unit = String(row[unitIdx] || '');
                const rate = parseFloat(row[rateIdx] || 0);
                const isLikelyItem = (qty || unit || rate || (colDesc.length > 5 && !colDesc.toUpperCase().includes('PAGE') && !colDesc.toUpperCase().includes('SUMMARY')));

                if (isLikelyItem) {
                     mockItems.push({
                        id: `item-${idCounter++}`,
                        type: 'division',
                        divisionNumber: currentDiv.num,
                        divisionName: currentDiv.name,
                        sectionCode: currentSection.code,
                        sectionName: currentSection.name,
                        sectionNameAr: currentSection.nameAr,
                        itemCode: colRef || String(idCounter),
                        desc_en: colDesc,
                        desc_ar: colDesc, 
                        qty: isNaN(qty) ? 0 : qty,
                        unit: unit,
                        rate: isNaN(rate) ? 0 : rate
                     });
                }
            });
        });

        if (mockItems.length === 0) {
           alert(locale === 'en' ? "Could not detect valid items. Please check format." : "لم يتم العثور على بنود صالحة.");
           setUploading(false);
           return;
        }

        const total = calculateTotal(mockItems);
        const optimisticBOQ: BOQDocument = {
          id: 'temp-' + Date.now(),
          uid: auth.currentUser?.uid || 'anon',
          designSessionId: 'upload',
          totalEstimate: total,
          items: mockItems,
          createdAt: new Date()
        };
        
        setBoq(optimisticBOQ);
        setItems(mockItems);
        
        await saveProjectBOQ({
          designSessionId: 'upload',
          totalEstimate: total,
          items: mockItems
        });

        setUploading(false);
      } catch (err) {
        console.error("Excel Parse Error:", err);
        alert("Failed to parse Excel file.");
        setUploading(false);
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (loading) return <div className="flex justify-center min-h-[60vh]"><Loader2 className="animate-spin text-blue-600" size={48} /></div>;

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
            <Calculator className="text-blue-600" />
            {t.title}
          </h1>
          <p className="text-gray-500 max-w-2xl">{t.subtitle}</p>
        </div>
        
        <div className="flex gap-3 relative">
          {boq && (
            <button 
              onClick={handlePrint}
              className="bg-white border-2 border-gray-100 text-gray-700 px-4 py-4 rounded-[2rem] font-bold flex items-center justify-center hover:bg-gray-50 hover:text-blue-600 transition-all shadow-sm group"
              title="Print BOQ to PDF"
            >
              <Printer size={20} className="group-hover:scale-110 transition-transform" />
            </button>
          )}
          
          <div className="relative">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="bg-white border-2 border-gray-100 text-gray-700 px-4 py-4 rounded-[2rem] font-bold flex items-center justify-center hover:bg-gray-50 hover:text-blue-600 transition-all shadow-sm"
            >
              <Settings size={20} />
            </button>
            <AnimatePresence>
              {showSettings && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }} 
                  animate={{ opacity: 1, y: 0, scale: 1 }} 
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full mt-2 right-0 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 min-w-[200px] z-50"
                >
                  <button 
                    onClick={handleResetDefaults}
                    className="w-full text-left px-4 py-3 rounded-xl hover:bg-red-50 text-red-600 font-bold text-sm flex items-center gap-2"
                  >
                    <RefreshCw size={16} />
                    {locale === 'en' ? 'Clear All Figures' : 'تصفير الأرقام'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Download Starter BOQ Button */}
          <button 
            onClick={handleDownloadTemplate}
            className="bg-white border-2 border-gray-100 text-gray-700 px-6 py-4 rounded-[2rem] font-bold flex items-center gap-3 hover:bg-gray-50 transition-all"
          >
            <Download size={18} />
            {t.downloadTemplate || (locale === 'en' ? 'Download Template' : 'تحميل النموذج')}
          </button>

          <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.xlsx,.xls" />
          {!boq ? (
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="bg-blue-600 text-white px-8 py-5 rounded-[2rem] font-black flex items-center gap-3 shadow-xl hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50">
              {uploading ? <Loader2 className="animate-spin" /> : <Upload size={20} />}
              {uploading ? t.uploading : t.uploadBoq}
            </button>
          ) : (
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="bg-white border-2 border-gray-100 text-gray-700 px-6 py-4 rounded-[2rem] font-bold flex items-center gap-3 hover:bg-gray-50 transition-all">
              {uploading ? <Loader2 className="animate-spin" size={18}/> : <Upload size={18}/>}
              {t.uploadBoq}
            </button>
          )}
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            
            {/* Grand Total Banner */}
            <div className="bg-[#1E77FF] p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-10 opacity-10"><TrendingUp size={140} /></div>
               <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                 <div>
                   <p className="text-blue-100 font-bold uppercase tracking-widest text-xs mb-2">{t.totalBudget}</p>
                   <div className="text-5xl font-black">
                      {formatCurrency(grandTotal)} <span className="text-xl">{locale === 'en' ? 'KWD' : 'د.ك'}</span>
                   </div>
                 </div>
                 {isEditing ? (
                    <div className="flex gap-3">
                      <button onClick={() => { setIsEditing(false); fetchBOQ(); }} className="bg-white/20 text-white px-6 py-3 rounded-2xl font-bold hover:bg-white/30 backdrop-blur-md">Cancel</button>
                      <button onClick={handleSaveChanges} disabled={saving} className="bg-white text-blue-600 px-8 py-3 rounded-2xl font-bold shadow-lg hover:bg-blue-50 flex items-center gap-2">
                        {saving ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>}
                        {t.saveChanges}
                      </button>
                    </div>
                 ) : (
                    <button onClick={() => setIsEditing(true)} className="bg-white/10 text-white border border-white/20 px-6 py-3 rounded-2xl font-bold hover:bg-white/20 backdrop-blur-md flex items-center gap-2">
                      <Edit3 size={18}/> {t.editMode}
                    </button>
                 )}
               </div>
            </div>

            {/* Main Navigation Tabs */}
            <div className="flex overflow-x-auto no-scrollbar gap-2 pb-2">
              <button onClick={() => setActiveTab('summary')} className={`px-6 py-3 rounded-xl font-black text-sm whitespace-nowrap transition-all flex items-center gap-2 ${activeTab === 'summary' ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>
                <PieChart size={16}/> {t.tabs.summary}
              </button>
              <button onClick={() => setActiveTab('divisions')} className={`px-6 py-3 rounded-xl font-black text-sm whitespace-nowrap transition-all flex items-center gap-2 ${activeTab === 'divisions' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>
                <Layers size={16}/> {t.tabs.divisions}
              </button>
              <button onClick={() => setActiveTab('oi')} className={`px-6 py-3 rounded-xl font-black text-sm whitespace-nowrap transition-all flex items-center gap-2 ${activeTab === 'oi' ? 'bg-purple-600 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>
                <FilePlus size={16}/> {t.tabs.oi}
              </button>
              <button onClick={() => setActiveTab('tas')} className={`px-6 py-3 rounded-xl font-black text-sm whitespace-nowrap transition-all flex items-center gap-2 ${activeTab === 'tas' ? 'bg-amber-600 text-white shadow-lg' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>
                <FileMinus size={16}/> {t.tabs.tas}
              </button>
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-blue-900/5 border border-gray-100 overflow-hidden min-h-[500px]">
              
              {/* ... Summary View ... */}
              {activeTab === 'summary' && (
                <div className="p-10">
                  <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-2">
                    <TableIcon className="text-gray-400" /> {locale === 'en' ? 'Bill No. 18 Summary' : 'ملخص جدول رقم ١٨'}
                  </h3>
                  <div className="overflow-x-auto">
                    {/* RTL Adjustment: Dynamic text-alignment on Table Container */}
                    <table className={`w-full ${locale === 'ar' ? 'text-right' : 'text-left'}`}>
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="py-4 text-xs font-black text-gray-400 uppercase tracking-widest w-24">{t.summaryTable.page}</th>
                          <th className="py-4 text-xs font-black text-gray-400 uppercase tracking-widest w-24">{t.summaryTable.div}</th>
                          <th className="py-4 text-xs font-black text-gray-400 uppercase tracking-widest">{t.summaryTable.title}</th>
                          {/* RTL Adjustment: Flip amount alignment for separation */}
                          <th className={`py-4 text-xs font-black text-gray-400 uppercase tracking-widest ${locale === 'ar' ? 'text-left' : 'text-right'}`}>{t.summaryTable.amount}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {divisionsList.map((div) => {
                          const total = calculateTotal(items.filter(i => i.divisionNumber === div.num && i.type === 'division'));
                          return (
                            <tr key={div.num} className="group hover:bg-blue-50/30 transition-colors">
                              <td className="py-5 text-xs font-bold text-gray-400">P-{div.num}</td>
                              <td className="py-5 text-sm font-black text-blue-600">{div.num}</td>
                              <td className="py-5 font-bold text-gray-700">{div.name}</td>
                              <td className={`py-5 font-black text-gray-900 ${locale === 'ar' ? 'text-left' : 'text-right'}`}>{formatCurrency(total)}</td>
                            </tr>
                          );
                        })}
                        {/* Footer Rows */}
                        <tr className="bg-purple-50/30">
                          <td className="py-5 text-xs font-bold text-gray-400">P-OI</td>
                          <td className="py-5 text-sm font-black text-purple-600">OI</td>
                          <td className="py-5 font-bold text-gray-700">{t.tabs.oi}</td>
                          <td className={`py-5 font-black text-purple-600 ${locale === 'ar' ? 'text-left' : 'text-right'}`}>{formatCurrency(calculateTotal(getItemsByType('oi')))}</td>
                        </tr>
                        <tr className="bg-amber-50/30">
                          <td className="py-5 text-xs font-bold text-gray-400">P-TAS</td>
                          <td className="py-5 text-sm font-black text-amber-600">TAS</td>
                          <td className="py-5 font-bold text-gray-700">{t.tabs.tas}</td>
                          <td className={`py-5 font-black text-amber-600 ${locale === 'ar' ? 'text-left' : 'text-right'}`}>{formatCurrency(calculateTotal(getItemsByType('tas')))}</td>
                        </tr>
                        <tr className="bg-gray-900 text-white">
                          <td colSpan={3} className="py-6 px-6 font-black text-lg uppercase tracking-widest">{t.totalBudget}</td>
                          <td className={`py-6 font-black text-2xl pr-4 ${locale === 'ar' ? 'text-left' : 'text-right'}`}>{formatCurrency(grandTotal)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ... Other Tabs (Divisions, OI, TAS) ... */}
              {activeTab === 'divisions' && (
                <div className="flex flex-col md:flex-row h-full min-h-[600px]">
                  {/* Division Sidebar */}
                  <div className="w-full md:w-64 border-b md:border-b-0 md:border-e border-gray-100 p-4 bg-gray-50/50">
                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 px-2">{t.tabs.divisions}</h4>
                    <div className="space-y-1 overflow-y-auto max-h-[600px] no-scrollbar">
                      {divisionsList.map(div => (
                        <button
                          key={div.num}
                          onClick={() => { setSelectedDivision(div.num); setSelectedSection(null); }} 
                          className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-between ${
                            selectedDivision === div.num ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:bg-white hover:shadow-sm'
                          }`}
                        >
                          <span className={selectedDivision === div.num ? "whitespace-normal break-words" : "truncate"}>{div.num} - {div.name}</span>
                          {selectedDivision === div.num && <ChevronRight size={14} className={locale === 'ar' ? 'rotate-180' : ''}/>}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Division Table Content */}
                  <div className="flex-1 p-8 relative">
                    <div className="mb-8">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-2xl font-black text-gray-900 mb-2">
                          {divisionsList.find(d => d.num === selectedDivision)?.name}
                        </h3>
                        {isEditing && (
                          <div className="flex gap-2">
                            {/* Updated Header Actions */}
                            <button 
                              onClick={openCreateSection} 
                              className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors font-bold text-xs flex items-center gap-2"
                            >
                              <Plus size={16} />
                              {t.sectionModal.addSection}
                            </button>
                            {selectedSection && (
                              <button onClick={openEditSection} className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-blue-50 hover:text-blue-600" title={t.sectionModal.rename}>
                                <Edit3 size={16} />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {currentSections.map((sec) => (
                          <button
                            key={sec.code}
                            onClick={() => setSelectedSection(sec.code)}
                            className={`px-4 py-3 rounded-xl text-xs font-bold text-left transition-all border flex items-center justify-between ${
                              selectedSection === sec.code 
                                ? 'bg-gray-900 text-white border-gray-900 shadow-md' 
                                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:bg-gray-50'
                            }`}
                          >
                            <span className={`mr-2 ${selectedSection === sec.code ? 'whitespace-normal break-words' : 'truncate'}`}>{sec.name}</span>
                            <span className={`text-[10px] font-mono opacity-60 shrink-0 ${selectedSection === sec.code ? 'text-gray-400' : 'text-gray-400'}`}>[{sec.code}]</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedSection || 'empty'}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        {selectedSection ? (
                          <div className="space-y-4">
                            <ItemTable 
                              items={items.filter(i => i.divisionNumber === selectedDivision && i.sectionCode === selectedSection)} 
                              isEditing={isEditing} 
                              onUpdate={handleUpdateItem} 
                              onDelete={handleDeleteItem}
                              locale={locale}
                              t={t}
                            />
                            {/* New Add Item Button at bottom of table area */}
                            {isEditing && (
                              <button 
                                onClick={handleAddItem}
                                className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 font-bold hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
                              >
                                <Plus size={16} />
                                {locale === 'en' ? 'Add New Item' : 'إضافة بند جديد'}
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-100">
                            <FolderOpen className="mx-auto mb-4 text-gray-300" size={48} />
                            <p className="text-gray-400 font-medium">{t.selectSection}</p>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {(activeTab === 'oi' || activeTab === 'tas') && (
                <div className="p-8">
                  <h3 className="text-2xl font-black text-gray-900 mb-2">{t.tabs[activeTab]}</h3>
                  <p className="text-gray-500 mb-8 max-w-2xl">{activeTab === 'oi' ? t.oiDesc : t.tasDesc}</p>
                  <ItemTable 
                    items={getItemsByType(activeTab)} 
                    isEditing={isEditing} 
                    onUpdate={handleUpdateItem} 
                    onDelete={handleDeleteItem}
                    locale={locale}
                    t={t}
                  />
                </div>
              )}

            </div>
        </motion.div>
      </AnimatePresence>

      {/* Section Create/Edit Modal */}
      <AnimatePresence>
        {showSectionModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSectionModal(false)} className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-md bg-white rounded-[2rem] p-8 shadow-2xl">
              <h3 className="text-xl font-black text-gray-900 mb-6">{sectionMode === 'create' ? t.sectionModal.createTitle : t.sectionModal.editTitle}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{t.sectionModal.code}</label>
                  <input type="text" value={sectionForm.code} onChange={(e) => setSectionForm({...sectionForm, code: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl font-bold border border-gray-100" placeholder="e.g. 033000" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{t.sectionModal.nameEn}</label>
                  <input type="text" value={sectionForm.nameEn} onChange={(e) => setSectionForm({...sectionForm, nameEn: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl font-bold border border-gray-100" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{t.sectionModal.nameAr}</label>
                  <input type="text" value={sectionForm.nameAr} onChange={(e) => setSectionForm({...sectionForm, nameAr: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl font-bold border border-gray-100 text-right" dir="rtl" />
                </div>
              </div>

              <div className="flex flex-col gap-3 mt-8">
                <div className="flex gap-4">
                  <button onClick={() => setShowSectionModal(false)} className="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200">{t.sectionModal.cancel}</button>
                  <button onClick={handleSaveSection} className="flex-1 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700">{t.sectionModal.save}</button>
                </div>
                
                {/* Delete Section Moved Here */}
                {sectionMode === 'edit' && (
                  <button 
                    onClick={handleDeleteSection} 
                    className="w-full py-3 rounded-xl font-bold text-red-500 bg-red-50 hover:bg-red-100 flex items-center justify-center gap-2 mt-2"
                  >
                    <Trash2 size={16} />
                    {t.sectionModal.delete}
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Reusable Table Component
const ItemTable = ({ items, isEditing, onUpdate, onDelete, locale, t }: any) => {
  if (items.length === 0) return <div className="text-gray-400 italic py-10 text-center">{t.noItems}</div>;

  const formatCurrency = (val: number) => val.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

  return (
    <div className="border border-gray-100 rounded-2xl overflow-hidden">
      <table className={`w-full ${locale === 'ar' ? 'text-right' : 'text-left'}`}>
        <thead className="bg-gray-50/50">
          <tr>
            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest w-12">{t.table.item}</th>
            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest w-1/3">{t.summaryTable.title}</th>
            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">{t.table.qty}</th>
            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">{t.table.unit}</th>
            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">{t.table.rate}</th>
            <th className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest ${locale === 'ar' ? 'text-left' : 'text-right'}`}>{t.table.total}</th>
            {isEditing && <th className="w-10"></th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {items.map((item: any) => (
            <tr key={item.id} className={`hover:bg-blue-50/10 transition-colors ${item.qty < 0 ? 'bg-red-50/30' : ''}`}>
              <td className="px-6 py-4 text-xs font-bold text-gray-500">
                {isEditing ? (
                  <input type="text" value={item.itemCode} onChange={(e) => onUpdate(item.id, 'itemCode', e.target.value)} className="w-10 p-1 bg-white border rounded text-center text-xs" />
                ) : item.itemCode}
              </td>
              <td className="px-6 py-4 text-sm font-medium text-gray-700">
                {isEditing ? (
                  <div className="space-y-2">
                    <input type="text" value={item.desc_en} onChange={(e) => onUpdate(item.id, 'desc_en', e.target.value)} className="w-full p-2 bg-white border rounded text-sm" placeholder="EN Desc" />
                    <input type="text" value={item.desc_ar} onChange={(e) => onUpdate(item.id, 'desc_ar', e.target.value)} className="w-full p-2 bg-white border rounded text-sm text-right" placeholder="AR Desc" dir="rtl" />
                  </div>
                ) : (
                  locale === 'en' ? item.desc_en : item.desc_ar
                )}
              </td>
              <td className="px-6 py-4 text-center">
                {isEditing ? (
                  <input type="number" value={item.qty} onChange={(e) => onUpdate(item.id, 'qty', e.target.value)} className="w-16 p-2 bg-white border border-blue-200 rounded-lg font-bold text-center text-blue-600 focus:ring-2 focus:ring-blue-500 outline-none" />
                ) : (
                  <span className={`font-bold ${item.qty < 0 ? 'text-red-500' : 'text-gray-600'}`}>{item.qty}</span>
                )}
              </td>
              <td className="px-6 py-4 text-center text-xs font-bold text-gray-400">
                {isEditing ? (
                  <input type="text" value={item.unit} onChange={(e) => onUpdate(item.id, 'unit', e.target.value)} className="w-12 p-1 bg-white border rounded text-center text-xs" />
                ) : item.unit}
              </td>
              <td className="px-6 py-4 text-center font-medium text-gray-600">
                {isEditing ? (
                  <input type="number" value={item.rate} onChange={(e) => onUpdate(item.id, 'rate', e.target.value)} className="w-20 p-2 bg-white border border-blue-200 rounded-lg font-bold text-center text-blue-600 focus:ring-2 focus:ring-blue-500 outline-none" step="0.001" />
                ) : (
                  item.rate.toFixed(3)
                )}
              </td>
              <td className={`px-6 py-4 font-black ${item.qty * item.rate < 0 ? 'text-red-600' : 'text-gray-900'} ${locale === 'ar' ? 'text-left' : 'text-right'}`}>
                {formatCurrency(item.qty * item.rate)}
              </td>
              {isEditing && (
                <td className="px-2">
                  <button onClick={() => onDelete(item.id)} className="text-gray-300 hover:text-red-500 transition-colors p-2">
                    <Trash2 size={16} />
                  </button>
                </td>
              )}
            </tr>
          ))}
          <tr className="bg-gray-50/50">
            <td colSpan={5} className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Total</td>
            <td className={`px-6 py-4 font-black text-lg text-gray-900 ${locale === 'ar' ? 'text-left' : 'text-right'}`}>
              {formatCurrency(items.reduce((acc: number, i: any) => acc + (i.qty * i.rate), 0))}
            </td>
            {isEditing && <td></td>}
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default BudgetPlanner;