import React, { createContext, useState, useContext, useEffect } from 'react';

const AppContext = createContext();

// Complete ZIMSTAT Staff List (42 staff members)
const staffList = [
  { id: 1, name: 'Connick Audrey', position: 'ICT Officer', department: 'ICT', division: 'Network', location: 'Harare', email: 'connick.audrey@zimstat.gov.zw', phone: '+263 712 345 678', employeeId: 'ZIM001' },
  { id: 2, name: 'Mhari Tavonga', position: 'ICT Officer', department: 'ICT', division: 'Application Dev', location: 'Harare', email: 'mhari.tavonga@zimstat.gov.zw', phone: '+263 712 345 679', employeeId: 'ZIM002' },
  { id: 3, name: 'Matindindi Mary', position: 'Administrator', department: 'Finance', division: 'Stores & Admin', location: 'Harare', email: 'matindindi.mary@zimstat.gov.zw', phone: '+263 712 345 680', employeeId: 'ZIM003' },
  { id: 4, name: 'Nyamakwenje Sylivia', position: 'Stores Officer', department: 'Finance', division: 'Stores & Admin', location: 'Harare', email: 'nyamakwenje.sylivia@zimstat.gov.zw', phone: '+263 712 345 681', employeeId: 'ZIM004' },
  { id: 5, name: 'Mugura Vimbai', position: 'Accountant', department: 'Finance', division: 'Accounts', location: 'Harare', email: 'mugura.vimbai@zimstat.gov.zw', phone: '+263 712 345 682', employeeId: 'ZIM005' },
  { id: 6, name: 'Fitinonasi Kafansiyanji', position: 'Data Processor', department: 'ICT', division: 'Data Processing', location: 'Harare', email: 'fitinonasi@zimstat.gov.zw', phone: '+263 712 345 683', employeeId: 'ZIM006' },
  { id: 7, name: 'Chare Chipo', position: 'Statistician', department: 'Production Statistics', division: 'Industry', location: 'Harare', email: 'chare.chipo@zimstat.gov.zw', phone: '+263 712 345 684', employeeId: 'ZIM007' },
  { id: 8, name: 'Zinyuku Charles', position: 'Statistician', department: 'Macrostatistics', division: 'National Accounts', location: 'Harare', email: 'zinyuku.charles@zimstat.gov.zw', phone: '+263 712 345 685', employeeId: 'ZIM008' },
  { id: 9, name: 'Nyamande James', position: 'Demographer', department: 'Demography & Analysis', division: 'Demography', location: 'Harare', email: 'nyamande.james@zimstat.gov.zw', phone: '+263 712 345 686', employeeId: 'ZIM009' },
  { id: 10, name: 'Mususa Micheal', position: 'Network Administrator', department: 'ICT', division: 'Network', location: 'Harare', email: 'mususa.micheal@zimstat.gov.zw', phone: '+263 712 345 687', employeeId: 'ZIM010' },
  { id: 11, name: 'Munapo Michael', position: 'Developer', department: 'ICT', division: 'Application Dev', location: 'Harare', email: 'munapo.michael@zimstat.gov.zw', phone: '+263 712 345 688', employeeId: 'ZIM011' },
  { id: 12, name: 'Derere Tanaka', position: 'Statistician', department: 'Production Statistics', division: 'Agriculture', location: 'Harare', email: 'derere.tanaka@zimstat.gov.zw', phone: '+263 712 345 689', employeeId: 'ZIM012' },
  { id: 13, name: 'Bere Ndagurwa Brillient', position: 'Statistician', department: 'Production Statistics', division: 'Environment', location: 'Harare', email: 'bere.brillient@zimstat.gov.zw', phone: '+263 712 345 690', employeeId: 'ZIM013' },
  { id: 14, name: 'Chigombe Justice', position: 'Auditor', department: "DG's Office", division: 'Audit', location: 'Harare', email: 'chigombe.justice@zimstat.gov.zw', phone: '+263 712 345 691', employeeId: 'ZIM014' },
  { id: 15, name: 'Chinho Kudakwashe', position: 'PR Officer', department: "DG's Office", division: 'PR', location: 'Harare', email: 'chinho.kudakwashe@zimstat.gov.zw', phone: '+263 712 345 692', employeeId: 'ZIM015' },
  { id: 16, name: 'Mareya Petronella', position: 'Risk Officer', department: "DG's Office", division: 'Risk Management', location: 'Harare', email: 'mareya.petronella@zimstat.gov.zw', phone: '+263 712 345 693', employeeId: 'ZIM016' },
  { id: 17, name: 'Sakarombe Emmerson', position: 'Statistician', department: 'Macrostatistics', division: 'Prices', location: 'Harare', email: 'sakarombe.emmerson@zimstat.gov.zw', phone: '+263 712 345 694', employeeId: 'ZIM017' },
  { id: 18, name: 'Katova Leonard', position: 'Statistician', department: 'Macrostatistics', division: 'Trade', location: 'Harare', email: 'katova.leonard@zimstat.gov.zw', phone: '+263 712 345 695', employeeId: 'ZIM018' },
  { id: 19, name: 'Mususa Rutendo', position: 'Statistician', department: 'Demography & Analysis', division: 'Vital Statistics', location: 'Harare', email: 'mususa.rutendo@zimstat.gov.zw', phone: '+263 712 345 696', employeeId: 'ZIM019' },
  { id: 20, name: 'Mudzviti Talent', position: 'Statistician', department: 'Demography & Analysis', division: 'Social Analysis', location: 'Harare', email: 'mudzviti.talent@zimstat.gov.zw', phone: '+263 712 345 697', employeeId: 'ZIM020' },
  { id: 21, name: 'Mutsengi Loice', position: 'NSS Officer', department: 'Statistical Services', division: 'NSS', location: 'Harare', email: 'mutsengi.loice@zimstat.gov.zw', phone: '+263 712 345 698', employeeId: 'ZIM021' },
  { id: 22, name: 'Mutungama Roseline', position: 'Sampling Officer', department: 'Statistical Services', division: 'Sampling Unit', location: 'Harare', email: 'mutungama.roseline@zimstat.gov.zw', phone: '+263 712 345 699', employeeId: 'ZIM022' },
  { id: 23, name: 'Bungu Eunice', position: 'Provincial Coordinator', department: 'Statistical Services', division: 'Provincial Operations', location: 'Harare', email: 'bungu.eunice@zimstat.gov.zw', phone: '+263 712 345 700', employeeId: 'ZIM023' },
  { id: 24, name: 'Murwira Diginence', position: 'Cartographer', department: 'Statistical Services', division: 'Cartography', location: 'Harare', email: 'murwira.digincence@zimstat.gov.zw', phone: '+263 712 345 701', employeeId: 'ZIM024' },
  { id: 25, name: 'Chomunondita Choruma', position: 'Statistician', department: 'Production Statistics', division: 'ICT', location: 'Harare', email: 'chomunondita@zimstat.gov.zw', phone: '+263 712 345 702', employeeId: 'ZIM025' },
  { id: 26, name: 'Munongerwa Clayton', position: 'Statistician', department: 'Production Statistics', division: 'Industry', location: 'Harare', email: 'munongerwa.clayton@zimstat.gov.zw', phone: '+263 712 345 703', employeeId: 'ZIM026' },
  { id: 27, name: 'Matizira Claudiuos', position: 'Statistician', department: 'Macrostatistics', division: 'National Accounts', location: 'Harare', email: 'matizira.claudiuos@zimstat.gov.zw', phone: '+263 712 345 704', employeeId: 'ZIM027' },
  { id: 28, name: 'Chinodakufa Beauty', position: 'Statistician', department: 'Demography & Analysis', division: 'Demography', location: 'Harare', email: 'chinodakufa.beauty@zimstat.gov.zw', phone: '+263 712 345 705', employeeId: 'ZIM028' },
  { id: 29, name: 'Nkomo Beauty', position: 'Statistician', department: 'Production Statistics', division: 'Agriculture', location: 'Bulawayo', email: 'nkomo.beauty@zimstat.gov.zw', phone: '+263 712 345 706', employeeId: 'ZIM029' },
  { id: 30, name: 'Simbarashe Simango', position: 'Provincial Officer', department: 'Statistical Services', division: 'Provincial Operations', location: 'Bulawayo', email: 'simbarashe.simango@zimstat.gov.zw', phone: '+263 712 345 707', employeeId: 'ZIM030' },
  { id: 31, name: 'Angeline Nyagwande', position: 'Statistician', department: 'Demography & Analysis', division: 'Social Analysis', location: 'Bulawayo', email: 'angeline.nyagwande@zimstat.gov.zw', phone: '+263 712 345 708', employeeId: 'ZIM031' },
  { id: 32, name: 'Machona Caroline', position: 'Statistician', department: 'Macrostatistics', division: 'Prices', location: 'Bulawayo', email: 'machona.caroline@zimstat.gov.zw', phone: '+263 712 345 709', employeeId: 'ZIM032' },
  { id: 33, name: 'Mukavanyashanu Loveness', position: 'Statistician', department: 'Production Statistics', division: 'Environment', location: 'Bulawayo', email: 'mukavanyashanu.loveness@zimstat.gov.zw', phone: '+263 712 345 710', employeeId: 'ZIM033' },
  { id: 34, name: 'Banya Collins', position: 'ICT Officer', department: 'ICT', division: 'Network', location: 'Bulawayo', email: 'banya.collins@zimstat.gov.zw', phone: '+263 712 345 711', employeeId: 'ZIM034' },
  { id: 35, name: 'Jachachira R', position: 'Stores Officer', department: 'Finance', division: 'Stores & Admin', location: 'Bulawayo', email: 'jachachira.r@zimstat.gov.zw', phone: '+263 712 345 712', employeeId: 'ZIM035' },
  { id: 36, name: 'Sango Rogers', position: 'Provincial Officer', department: 'Statistical Services', division: 'Provincial Operations', location: 'Manicaland', email: 'sango.rogers@zimstat.gov.zw', phone: '+263 712 345 713', employeeId: 'ZIM036' },
  { id: 37, name: 'Magigwana Petros', position: 'Statistician', department: 'Production Statistics', division: 'Industry', location: 'Manicaland', email: 'magigwana.petros@zimstat.gov.zw', phone: '+263 712 345 714', employeeId: 'ZIM037' },
  { id: 38, name: 'Sambo Mollen', position: 'Statistician', department: 'Macrostatistics', division: 'Trade', location: 'Manicaland', email: 'sambo.mollen@zimstat.gov.zw', phone: '+263 712 345 715', employeeId: 'ZIM038' },
  { id: 39, name: 'Chikonye Tawanda', position: 'Statistician', department: 'Production Statistics', division: 'Agriculture', location: 'Masvingo', email: 'chikonye.tawanda@zimstat.gov.zw', phone: '+263 712 345 716', employeeId: 'ZIM039' },
  { id: 40, name: 'Moyo Nkosilathi', position: 'Statistician', department: 'Macrostatistics', division: 'Trade', location: 'Matabeleland North', email: 'moyo.nkosilathi@zimstat.gov.zw', phone: '+263 712 345 717', employeeId: 'ZIM040' },
  { id: 41, name: 'Dube Thandeka', position: 'Statistician', department: 'Demography & Analysis', division: 'Demography', location: 'Matabeleland South', email: 'dube.thandeka@zimstat.gov.zw', phone: '+263 712 345 718', employeeId: 'ZIM041' },
  { id: 42, name: 'Sibanda Bekithemba', position: 'Statistician', department: 'Production Statistics', division: 'Environment', location: 'Midlands', email: 'sibanda.bekithemba@zimstat.gov.zw', phone: '+263 712 345 719', employeeId: 'ZIM042' }
];

// ZIMSTAT Locations
const zimstatProvinces = [
  'Harare', 'Bulawayo', 'Manicaland', 'Mashonaland Central', 
  'Mashonaland East', 'Mashonaland West', 'Matabeleland North', 
  'Matabeleland South', 'Midlands', 'Masvingo'
];

const zimstatDistricts = {
  'Harare': ['Harare Central', 'Harare East', 'Harare West', 'Makombe'],
  'Bulawayo': ['Bulawayo Central', 'Bulawayo North', 'Bulawayo South'],
  'Manicaland': ['Buhera', 'Chimanimani', 'Chipinge', 'Makoni', 'Mutare', 'Mutasa', 'Nyanga', 'Rusape'],
  'Mashonaland Central': ['Bindura', 'Centenary', 'Guruve', 'Mazowe', 'Mount Darwin', 'Rushinga', 'Shamva', 'Mbire', 'Mvurwi'],
  'Mashonaland East': ['Chikomba', 'Goromonzi', 'Hwedza', 'Marondera', 'Mudzi', 'Murehwa', 'Mutoko', 'Seke', 'UMP', 'Ruwa'],
  'Mashonaland West': ['Chegutu', 'Hurungwe', 'Mhondoro-Ngezi', 'Kariba', 'Makonde', 'Zvimba', 'Sanyati', 'Chinhoyi', 'Kadoma', 'Norton', 'Karoi'],
  'Matabeleland North': ['Binga', 'Bubi', 'Hwange', 'Lupane', 'Nkayi', 'Tsholotsho', 'Umguza', 'Victoria Falls'],
  'Matabeleland South': ['Bulilima', 'Mangwe', 'Gwanda', 'Insiza', 'Matobo', 'Umzingwane', 'Beitbridge', 'Plumtree'],
  'Midlands': ['Chirumhanzu', 'Gokwe North', 'Gokwe South', 'Kwekwe', 'Mberengwa', 'Shurugwi', 'Zvishavane', 'Gweru', 'Redcliff'],
  'Masvingo': ['Bikita', 'Chiredzi', 'Chivi', 'Gutu', 'Masvingo', 'Mwenezi', 'Zaka']
};

// ZIMSTAT Asset Categories
const assetCategories = ['Tablet', 'Laptop', 'Furniture', 'Vehicle', 'AV Equipment', 'Appliance', 'Networking'];

// Generate initial assets with ZIMSTAT locations
const generateInitialAssets = () => {
  const assets = [];
  const tabletModels = ['iPad Pro 12.9"', 'iPad Air 5th Gen', 'Samsung Tab S9', 'Samsung Tab A7', 'iPad Mini 6th Gen'];
  const laptopModels = ['Dell XPS 15', 'HP EliteBook 840 G9', 'Lenovo ThinkPad X1', 'MacBook Pro 14"', 'Dell Latitude 5530'];
  const furnitureItems = ['Executive Desk', 'Office Chair', 'Conference Table', 'Filing Cabinet', 'Bookshelf', 'Staff Desk'];
  const vehicleModels = ['Toyota Hilux', 'Nissan NP300', 'Ford Ranger', 'Isuzu KB', 'Mitsubishi Triton'];
  
  let id = 1;
  
  // Generate Tablets
  for (let i = 1; i <= 15; i++) {
    assets.push({
      id: id++,
      tag: `ZIM-TAB-${String(i).padStart(3, '0')}`,
      name: tabletModels[Math.floor(Math.random() * tabletModels.length)],
      category: 'Tablet',
      serial: `SN-TAB-${String(i).padStart(6, '0')}`,
      location: zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)],
      status: Math.random() > 0.7 ? 'stock' : (Math.random() > 0.9 ? 'repair' : 'active'),
      assignedTo: Math.random() > 0.3 ? staffList[Math.floor(Math.random() * staffList.length)].name : null,
      value: Math.floor(Math.random() * 800) + 400,
      purchaseDate: `202${Math.floor(Math.random() * 3) + 1}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      warrantyUntil: `202${Math.floor(Math.random() * 3) + 5}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      condition: ['New', 'Excellent', 'Good', 'Fair'][Math.floor(Math.random() * 4)],
      lat: getLatForLocation(zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)]),
      lng: getLngForLocation(zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)])
    });
  }
  
  // Generate Laptops
  for (let i = 1; i <= 12; i++) {
    assets.push({
      id: id++,
      tag: `ZIM-LAP-${String(i).padStart(3, '0')}`,
      name: laptopModels[Math.floor(Math.random() * laptopModels.length)],
      category: 'Laptop',
      serial: `SN-LAP-${String(i).padStart(6, '0')}`,
      location: zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)],
      status: Math.random() > 0.7 ? 'stock' : (Math.random() > 0.9 ? 'repair' : 'active'),
      assignedTo: Math.random() > 0.3 ? staffList[Math.floor(Math.random() * staffList.length)].name : null,
      value: Math.floor(Math.random() * 1500) + 800,
      purchaseDate: `202${Math.floor(Math.random() * 3) + 1}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      warrantyUntil: `202${Math.floor(Math.random() * 3) + 5}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      condition: ['New', 'Excellent', 'Good', 'Fair'][Math.floor(Math.random() * 4)],
      lat: getLatForLocation(zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)]),
      lng: getLngForLocation(zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)])
    });
  }
  
  // Generate Furniture
  for (let i = 1; i <= 10; i++) {
    assets.push({
      id: id++,
      tag: `ZIM-FUR-${String(i).padStart(3, '0')}`,
      name: furnitureItems[Math.floor(Math.random() * furnitureItems.length)],
      category: 'Furniture',
      serial: `SN-FUR-${String(i).padStart(6, '0')}`,
      location: zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)],
      status: Math.random() > 0.8 ? 'stock' : 'active',
      assignedTo: null,
      value: Math.floor(Math.random() * 500) + 100,
      purchaseDate: `202${Math.floor(Math.random() * 3) + 1}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      warrantyUntil: null,
      condition: ['New', 'Excellent', 'Good', 'Fair'][Math.floor(Math.random() * 4)],
      lat: getLatForLocation(zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)]),
      lng: getLngForLocation(zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)])
    });
  }
  
  // Generate Vehicles
  for (let i = 1; i <= 5; i++) {
    assets.push({
      id: id++,
      tag: `ZIM-VEH-${String(i).padStart(3, '0')}`,
      name: vehicleModels[Math.floor(Math.random() * vehicleModels.length)],
      category: 'Vehicle',
      serial: `SN-VEH-${String(i).padStart(6, '0')}`,
      location: zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)],
      status: 'active',
      assignedTo: staffList[Math.floor(Math.random() * staffList.length)].name,
      value: Math.floor(Math.random() * 20000) + 15000,
      purchaseDate: `202${Math.floor(Math.random() * 2) + 1}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      warrantyUntil: null,
      condition: ['Excellent', 'Good'][Math.floor(Math.random() * 2)],
      lat: getLatForLocation(zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)]),
      lng: getLngForLocation(zimstatProvinces[Math.floor(Math.random() * zimstatProvinces.length)])
    });
  }
  
  return assets;
};

// Helper function to get coordinates for Zimbabwe locations
const getLatForLocation = (location) => {
  const coords = {
    'Harare': -17.8252,
    'Bulawayo': -20.1325,
    'Manicaland': -18.9216,
    'Mashonaland Central': -16.8000,
    'Mashonaland East': -17.5000,
    'Mashonaland West': -16.8000,
    'Matabeleland North': -18.5000,
    'Matabeleland South': -20.5000,
    'Midlands': -19.0000,
    'Masvingo': -20.0000
  };
  return coords[location] || -19.0154;
};

const getLngForLocation = (location) => {
  const coords = {
    'Harare': 31.0335,
    'Bulawayo': 28.6260,
    'Manicaland': 32.5000,
    'Mashonaland Central': 30.5000,
    'Mashonaland East': 31.5000,
    'Mashonaland West': 29.5000,
    'Matabeleland North': 27.0000,
    'Matabeleland South': 29.0000,
    'Midlands': 29.5000,
    'Masvingo': 30.5000
  };
  return coords[location] || 29.1549;
};

export const AppProvider = ({ children }) => {
  const [assets, setAssets] = useState(() => {
    const saved = localStorage.getItem('zimstat_assets');
    return saved ? JSON.parse(saved) : generateInitialAssets();
  });
  
  const [staff, setStaff] = useState(() => {
    const saved = localStorage.getItem('zimstat_staff');
    return saved ? JSON.parse(saved) : staffList;
  });
  
  const [assignments, setAssignments] = useState(() => {
    const saved = localStorage.getItem('zimstat_assignments');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [transfers, setTransfers] = useState(() => {
    const saved = localStorage.getItem('zimstat_transfers');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [maintenance, setMaintenance] = useState(() => {
    const saved = localStorage.getItem('zimstat_maintenance');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('zimstat_categories');
    return saved ? JSON.parse(saved) : assetCategories;
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('zimstat_assets', JSON.stringify(assets));
  }, [assets]);
  
  useEffect(() => {
    localStorage.setItem('zimstat_staff', JSON.stringify(staff));
  }, [staff]);
  
  useEffect(() => {
    localStorage.setItem('zimstat_assignments', JSON.stringify(assignments));
  }, [assignments]);
  
  useEffect(() => {
    localStorage.setItem('zimstat_transfers', JSON.stringify(transfers));
  }, [transfers]);
  
  useEffect(() => {
    localStorage.setItem('zimstat_maintenance', JSON.stringify(maintenance));
  }, [maintenance]);
  
  useEffect(() => {
    localStorage.setItem('zimstat_categories', JSON.stringify(categories));
  }, [categories]);

  const addAsset = (asset) => {
    const newAsset = { ...asset, id: assets.length + 1 };
    setAssets([...assets, newAsset]);
    return newAsset;
  };
  
  const updateAsset = (id, updates) => {
    setAssets(assets.map(asset => asset.id === id ? { ...asset, ...updates } : asset));
  };
  
  const deleteAsset = (id) => {
    setAssets(assets.filter(asset => asset.id !== id));
  };
  
  const addStaff = (staffMember) => {
    const newStaff = { ...staffMember, id: staff.length + 1, employeeId: `ZIM${String(staff.length + 1).padStart(3, '0')}` };
    setStaff([...staff, newStaff]);
    return newStaff;
  };
  
  const updateStaff = (id, updates) => {
    setStaff(staff.map(s => s.id === id ? { ...s, ...updates } : s));
  };
  
  const deleteStaff = (id) => {
    setStaff(staff.filter(s => s.id !== id));
  };
  
  const addAssignment = (assignment) => {
    const newAssignment = { ...assignment, id: assignments.length + 1, assignedDate: new Date().toISOString() };
    setAssignments([...assignments, newAssignment]);
    updateAsset(assignment.assetId, { status: 'active', assignedTo: assignment.staffName });
    return newAssignment;
  };
  
  const addTransfer = (transfer) => {
    const newTransfer = { ...transfer, id: transfers.length + 1, transferDate: new Date().toISOString() };
    setTransfers([...transfers, newTransfer]);
    updateAsset(transfer.assetId, { location: transfer.toLocation });
    return newTransfer;
  };
  
  const addMaintenance = (report) => {
    const newReport = { ...report, id: maintenance.length + 1, reportedDate: new Date().toISOString(), status: 'pending' };
    setMaintenance([...maintenance, newReport]);
    updateAsset(report.assetId, { status: 'repair' });
    return newReport;
  };
  
  const addCategory = (category) => {
    setCategories([...categories, category]);
  };
  
  const addProvince = (province) => {
    if (!zimstatProvinces.includes(province)) {
      zimstatProvinces.push(province);
    }
  };
  
  const addDistrict = (province, district) => {
    if (!zimstatDistricts[province]) {
      zimstatDistricts[province] = [];
    }
    if (!zimstatDistricts[province].includes(district)) {
      zimstatDistricts[province].push(district);
    }
  };

  return (
    <AppContext.Provider value={{
      assets,
      staff,
      assignments,
      transfers,
      maintenance,
      categories,
      zimstatProvinces,
      zimstatDistricts,
      addAsset,
      updateAsset,
      deleteAsset,
      addStaff,
      updateStaff,
      deleteStaff,
      addAssignment,
      addTransfer,
      addMaintenance,
      addCategory,
      addProvince,
      addDistrict
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};