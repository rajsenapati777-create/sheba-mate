const TAB_HEADERS = {
  Services: ['id','name','description','price','unit','enabled','sortOrder'],
  ServiceAreas: ['id','name','enabled','sortOrder'],
  Banners: ['id','position','title','imageUrl','enabled','sortOrder'],
  Offers: ['id','title','message','enabled','startAt','endAt'],
  Bookings: ['id','createdAt','customerName','phone','serviceId','serviceName','quantity','unitPrice','totalPrice','areaId','areaName','address','preferredDate','preferredTime','notes','status'],
  Config: ['key','value']
};

function setupShebaMate() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SHEBAMATE_SHEET_ID');
  const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('ShebaMate Business Database');
  props.setProperty('SHEBAMATE_SHEET_ID', ss.getId());
  Object.keys(TAB_HEADERS).forEach(name => {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) sh.appendRow(TAB_HEADERS[name]);
    sh.setFrozenRows(1);
  });
  const serviceSheet = ss.getSheetByName('Services');
  if (serviceSheet.getLastRow() === 1) {
    const defaults = [
      ['home-cleaning','Home Cleaning','',250,'job',true,1],
      ['bathroom-cleaning','Bathroom Cleaning','',250,'job',true,2],
      ['kitchen-cleaning','Kitchen Cleaning','',250,'job',true,3],
      ['water-tank-cleaning','Water Tank Cleaning','',250,'job',true,4],
      ['painter','Painter','',599,'job',true,5],
      ['coconut-climber','Coconut Climber','',99,'job',true,6],
      ['bike-wash','Bike Wash','',100,'job',true,7],
      ['car-wash','Car Wash','',200,'job',true,8],
      ['toilet-cleaning','Toilet Cleaning','',250,'job',true,9]
    ];
    serviceSheet.getRange(2,1,defaults.length,7).setValues(defaults);
  }
  const b = ss.getSheetByName('Banners');
  if (b.getLastRow() === 1) {
    const rows = [];
    for (let i=1; i<=4; i++) rows.push(['top-'+i,'top','','',false,i]);
    rows.push(['bottom-1','bottom','','',false,1]);
    b.getRange(2,1,5,6).setValues(rows);
  }
  return {spreadsheetUrl:ss.getUrl(), message:'Database structure created'};
}

function doGet(e) {
  const action = e && e.parameter ? e.parameter.action : 'publicData';
  if (action !== 'publicData') return respond({ok:false,error:'Unsupported action'});
  try {
    return respond({ok:true,data:{
      services: readRows('Services').filter(x => enabled(x.enabled)),
      areas: readRows('ServiceAreas').filter(x => enabled(x.enabled)),
      banners: readRows('Banners').filter(x => enabled(x.enabled) && x.imageUrl),
      offers: readRows('Offers').filter(x => enabled(x.enabled))
    }});
  } catch (err) { return respond({ok:false,error:String(err)}); }
}

function readRows(name) {
  const id = PropertiesService.getScriptProperties().getProperty('SHEBAMATE_SHEET_ID');
  if (!id) throw new Error('Run setupShebaMate first');
  const values = SpreadsheetApp.openById(id).getSheetByName(name).getDataRange().getValues();
  if (values.length < 2) return [];
  return values.slice(1).filter(row => row.some(v => v !== '' && v !== null)).map(row => {
    const item = {}; values[0].forEach((key,i) => item[key] = row[i]); return item;
  });
}

function enabled(value) { return value === true || String(value).toLowerCase() === 'true'; }
function respond(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }

// Booking creation and protected Admin API will be added after request/security testing.
// Do not deploy this read-only foundation as a live booking backend.