import fs from "fs"; import {TALK} from "./src/talk.js";
const o={}; for(const [k,[,l]] of Object.entries(TALK)) o[k]=l;
o.WORDS??=["Selam!","Buraya gel!","Paket bende","Bekle beni","Yarışalım mı?","Eyvallah!"];
o.ESNAF??=Object.assign([],{0:"Hoş geldin, paketin hazır.",1:"Hoş geldin, tost ister misin?",3:"Hoş geldin, motorlara bir bakalım.",4:"Yeni çıktı, sıcacık!",5:"Çayı taze demledim.",6:"Hoş geldin komşu!",8:"Hoş geldin. Silah seçip arenada deneyebilirsin.",20:"İyi yolculuklar!",21:"Kasaya yaklaş."});
fs.writeFileSync("./ses/arac/sozler.json",JSON.stringify(o)); console.log(Object.keys(o).length);
