export const aisles = ['Smartphones','Laptops','Headphones','Smartwatches','Tablets','Accessories'];
export const items = [
  ['iPhone 17',0,799,'Lavender · 256 GB',true],
  ['MacBook Air 13″',1,999,'Sky Blue · 16 GB memory',true],
  ['Sony WH-1000XM5',2,349,'Black · Wireless noise canceling',false],
  ['Apple Watch SE 3',3,249,'Aluminum · GPS',true],
  ['iPad Air',4,599,'Purple · Wi-Fi',true],
  ['Magic Mouse',5,79,'Wireless · Multi-Touch',false],
  ['iPhone 16',0,699,'Ultramarine · 128 GB',false],
  ['MacBook Pro 14″',1,1599,'Space Black · Retina display',false],
  ['AirPods Max',2,549,'Midnight · Over-ear audio',true],
  ['Apple Watch Ultra',3,799,'Titanium · GPS + Cellular',false],
  ['iPad Pro 11″',4,999,'Space Black · Wi-Fi',false],
  ['Magic Keyboard',5,99,'Wireless · Compact layout',true]
];
export const parts = [
  ['Processor',[['Ryzen 5 7600',199,88],['Ryzen 7 7700',289,88]]],
  ['Motherboard',[['MSI PRO B650M-A WiFi',159,42],['ASUS TUF Gaming B650-Plus',199,48]]],
  ['Graphics card',[['GeForce RTX 4060',299,115],['GeForce RTX 4070',549,200]]],
  ['Memory',[['16 GB DDR5 kit',59,7],['32 GB DDR5 kit',99,10]]],
  ['Storage',[['1 TB NVMe SSD',69,6],['2 TB NVMe SSD',119,8]]],
  ['CPU cooler',[['Thermalright Assassin X 120',25,3],['DeepCool AK400',35,4]]],
  ['Case',[['Corsair 4000D Airflow',95,5],['Fractal Design Pop Air',89,7]]],
  ['Power supply',[['Corsair RM650 · 650 W',89,0],['Corsair RM750e · 750 W',109,0]]]
];
export const offers = [
  {code:'VOLT10',rate:.1,label:'10% off',desc:'Save on the entire store with a minimum spend of $100.',min:100},
  {code:'SOUND15',rate:.15,label:'15% off audio',desc:'Take 15% off headphones in your bag.',aisle:2},
  {code:'BUILD5',rate:.05,label:'5% off PC parts',desc:'Save on every component you select in the PC Builder.',parts:true}
];
