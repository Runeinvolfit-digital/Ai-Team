import type {Kind,Item} from './types'
import {today} from './site'
export function seed():Item[]{
 const offset=(n:number)=>{const d=new Date(today());d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
 const item=(kind:Kind,id:string,title:string,summary:string,body:string,image:string,category:string,extra:Partial<Item>={}):Item=>({
 id,kind,title,summary,body,image:'/images/'+image+'.webp',category,club:'',url:'',date:offset(0),time:'',location:'',demo:true,...extra})
 return [
 item('verenigingen','groen','Groenwerkgroep','Samen zorgen voor meer bloemen en groen langs de dorpspaden.','Van zaadjes ruilen tot bermen opruimen. Neem gerust je eigen tuinhandschoenen mee of sluit aan voor een kop koffie.','tuin','Natuur'),
 item('verenigingen','klank','Dorpsmuziek','Een plek voor iedereen die graag samen muziek maakt.','We spelen buiten als het weer dat toelaat. Ook zonder instrument kun je meedoen met de zanggroep.','muziek','Cultuur'),
 item('verenigingen','buiten','Wandelclub','Op pad met buurtgenoten, in het tempo van de groep.','We kiezen samen een korte of lange route. Meld het vooraf als je een toegankelijk pad nodig hebt.','weide','Sport'),
 item('agenda','koffie','Koffie in De Bining','Schuif aan voor koffie en ontmoet je buren.','Neem een buur mee of kom alleen. Bij de leestafel is ruimte om ideeën voor een volgende bijeenkomst te delen.','bining','Ontmoeten',{date:offset(3),time:'10:00',location:'De Bining'}),
 item('agenda','wandeling','Langs het water','Wandel mee langs de oevers tussen de twee dorpen.','We vertrekken samen en stoppen halverwege voor thee. Trek stevige schoenen aan en neem je eigen beker mee.','brug','Buiten',{date:offset(6),time:'09:30',location:'Bij de brug',club:'buiten'}),
 item('agenda','concert','Muziek aan de vaart','Een openluchtconcert voor jong en oud.','Neem een kleedje mee. Na het concert mogen kinderen de instrumenten uitproberen. Bij regen spelen we binnen.','muziek','Cultuur',{date:offset(11),time:'19:30',location:'Aan de vaart',club:'klank'}),
 item('agenda','ruilen','Stekjes ruilen','Ruil planten, zaden en tips met dorpsgenoten.','Geef elk stekje een kaartje mee met de naam van de plant. Ook zonder stekjes ben je welkom.','tuin','Buiten',{date:offset(24),time:'14:00',location:'De Bining',club:'groen'}),
 item('nieuws','handen','Help mee in het dorpsgroen','Een paar uur over? De groenwerkgroep zoekt extra handen.','We maken kleine ploegjes voor het snoeien en het ophalen van zwerfafval. Geef via het contactformulier aan wat je graag doet en wanneer je kunt helpen.','tuin','Vrijwilligers',{date:offset(-1),club:'groen'}),
 item('nieuws','verhalen','Wie herkent deze plek?','Voor het dorpsarchief verzamelen we verhalen over het leven aan het water.','We horen graag welke herinneringen je hebt aan de brug en de vaart. Stuur eerst een korte beschrijving en deel geen herkenbare beelden zonder toestemming.','boot','Dorpsleven',{date:offset(-5)}),
 item('nieuws','blad','Schrijf mee aan Brêgenijs','De redactie nodigt dorpsgenoten uit om een bijdrage te schrijven.','Een recept, een herinnering of een verslag van de laatste wandeling? Laat via het contactformulier weten waarover je wilt schrijven.','blad','Dorpsblad',{date:offset(-9)}),
 item('documenten','proef','Brêgenijs · proefnummer','Een kijkje in het digitale dorpsblad.','Aan de leestafel.\n\nIn dit voorbeeldnummer verzamelen we verhalen rond het water. In het volgende nummer is ruimte voor een eigen bijdrage van de wandelclub.','blad','Dorpsblad'),
 item('documenten','oproep','Verhalen voor het archief','Hoe lever je een herinnering aan?','Noteer de plek, het jaar en de bron. Lever alleen materiaal aan waarvoor publicatietoestemming is geregeld.','kerk','Document'),
 ...['kerk','weide','water','brug','boot','tuin'].map((img,i)=>item('fotos',img,['Dorpszicht','Tussen de velden','Onder zeil','Aan de brug','In de luwte','In de tuin'][i],'Tijdelijke sfeerillustratie','',img,i%2?'Op het land':'Aan het water'))
 ]
}
