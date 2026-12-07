/* Hoop Builder — college wheels. Ratings are on a COLLEGE scale (they drop when you reach the NBA).
   Entry: "Name/level/strengths" — level 6-11, strengths are trait tags (a leading "-" marks a weakness).
   Guards/Wings tags: tre mid han pas spd ath def fin clu iq · Bigs tags: pst reb blk idf ath str sht pas hnd iq
   Lists per school: [legends E, legends L, recent E, recent L] (recent = roughly 2022-2026 college seasons). */
const CP_RAW={
"Duke":["Grant Hill/11/ath,fin,pas,def|Bobby Hurley/10/pas,han,clu|JJ Redick/10/tre,mid,clu|Jay Williams/10/han,spd,fin|Kyrie Irving/10/han,fin,mid|Shane Battier/10/def,iq,tre",
 "Christian Laettner/11/pst,sht,clu,iq|Zion Williamson/11/ath,str,hnd|Elton Brand/10/pst,reb,str|Paolo Banchero/10/pst,sht,pas",
 "John Blackwell/9/mid,fin,ath|Caleb Foster/8/han,pas,def|Cayden Boozer/8/pas,iq,han|Dame Sarr/8/ath,def,tre|Deron Rippey Jr./7/spd,han|Cameron Williams/7/tre,mid",
 "Patrick Ngongba II/9/pst,blk,reb|Bryson Howard/7/sht,hnd|Joaquim Boumtje Boumtje/7/blk,str|Maxime Meyer/6/reb"],
"North Carolina":["Michael Jordan/11/ath,fin,def,clu|Vince Carter/10/ath,fin,tre|Phil Ford/10/pas,han,spd|Ty Lawson/9/spd,pas,han",
 "James Worthy/11/hnd,ath,pst|Tyler Hansbrough/10/str,reb,hnd|Sam Perkins/9/sht,blk,iq|Rasheed Wallace/10/pst,blk,sht",
 "Neoklis Avdalas/8/pas,han,-def|Angelo Brizzi/8/tre,mid|Jaydon Young/7/tre,mid|Terrence Brown/7/mid,fin|Maximo Adams/7/ath,def|Isaiah Denis/6/spd",
 "Jarin Stevenson/8/sht,blk|Sayon Keita/7/blk,reb|Alex Samodurov/7/reb,str|Kevin Thomas/6/reb"],
"Kentucky":["John Wall/10/spd,han,pas|Jamal Murray/10/tre,mid,clu|Devin Booker/9/mid,tre,iq|Tyler Herro/9/tre,mid|Shai Gilgeous-Alexander/9/mid,han,fin",
 "Anthony Davis/11/blk,idf,ath,hnd|Dan Issel/10/pst,sht,reb|Karl-Anthony Towns/10/pst,sht,reb|DeMarcus Cousins/10/pst,str,reb",
 "Milan Momcilovic/9/tre,mid,iq|Zoom Diallo/8/han,spd,pas|Kam Williams/7/tre,def|Trent Noah/7/tre,iq|Jerone Morton/7/fin,def|Justin McBride/6/mid",
 "Malachi Moreno/8/pst,pas,reb|Franck Kepnang/7/blk,idf|Alex Wilkins/7/reb,str|Ousmane N'Diaye/7/blk,ath"],
"Kansas":["Paul Pierce/10/mid,fin,clu|Kirk Hinrich/9/pas,def,iq|Mario Chalmers/9/def,tre,clu|Andrew Wiggins/9/ath,fin,def|Jo Jo White/9/mid,han",
 "Wilt Chamberlain/11/reb,pst,str,ath,blk|Danny Manning/11/pst,pas,iq|Joel Embiid/10/blk,pst,idf|Clyde Lovellette/9/pst,sht",
 "Tyran Stokes/9/ath,fin,def|Dennis Parker Jr./8/def,ath|Leroy Blyden Jr./8/han,pas|Kohl Rosario/7/tre|Taylen Kinney/7/han,spd|Grant Mordini/6/tre",
 "Keanu Dawes/8/reb,str|Christian Reeves/8/blk,idf|Davion Adkins/7/ath,pst|Paul Mbiya/6/reb"],
"UConn":["Ray Allen/11/tre,mid,ath|Kemba Walker/10/han,clu,mid|Richard Hamilton/9/mid,iq|Shabazz Napier/9/clu,han,tre|Ben Gordon/9/tre,mid",
 "Emeka Okafor/10/blk,idf,reb|Andre Drummond/9/reb,ath,-sht|Donyell Marshall/9/sht,pst",
 "Braylon Mullins/9/tre,mid,clu|Silas Demary Jr./9/han,pas,def|Jayden Ross/8/ath,def|Nikolas Khamenia/7/mid,iq|Isaiah Shaw/6/spd|Nils Machowski/6/tre",
 "Oskar Giltay/7/sht,reb|Najai Hines/7/blk,ath|Elmir Dzafic/7/reb,str|Jaye Nash/6/reb"],
"UCLA":["Reggie Miller/10/tre,clu,mid|Gail Goodrich/10/mid,fin|Russell Westbrook/9/ath,spd,def|Marques Johnson/10/fin,ath|Jrue Holiday/8/def,pas",
 "Kareem Abdul-Jabbar/11/pst,blk,hnd,iq,reb|Bill Walton/11/pas,reb,blk,iq|Kevin Love/10/reb,pas,sht|Sidney Wicks/9/ath,pst",
 "Jaylen Petty/8/tre,mid|Azavier Robinson/8/han,pas|Trent Perry/8/fin,han|Eric Dailey/8/ath,fin|Joe Philon/8/ath,tre|Brandon Williams/6/def",
 "Xavier Booker/7/blk,sht|Filip Jovic/7/reb,pst|Nikola Kusturica/7/reb,str|Sergej Macura/7/sht,hnd"],
"Gonzaga":["John Stockton/10/pas,def,iq|Jalen Suggs/10/clu,def,ath|Adam Morrison/10/mid,tre,clu|Dan Dickau/9/tre,pas",
 "Domantas Sabonis/10/reb,pst,pas|Chet Holmgren/10/blk,sht,hnd|Drew Timme/11/pst,hnd,iq|Brandon Clarke/9/blk,ath",
 "Isiah Harwell/8/ath,mid|Parker Jefferson/8/pas,han|Luca Foster/7/ath,fin|Davis Fogle/7/tre|Juwan Ekanga-Ewaha/6/def",
 "Braden Huff/9/pst,hnd,sht|Izan Almansa/8/pst,ath|Massamba Diop/8/blk,idf|Sam Funches/6/reb|Nathan De Sousa/6/reb"],
"Villanova":["Kyle Lowry/9/def,pas,str|Jalen Brunson/11/mid,han,iq|Kerry Kittles/10/mid,fin|Mikal Bridges/9/def,tre|Randy Foye/9/mid,tre",
 "Ed Pinckney/9/pst,reb,idf|Omari Spellman/8/sht,reb",
 "Tyler Perkins/8/mid,han|Devin Royal/8/mid,fin|Matt Hodge/7/tre,def|Darryl Simmons II/7/han,pas|Jake Fiegen/7/tre|Elijah Crawford/7/fin",
 "Kwame Evans Jr./8/sht,pas,hnd|Abdou Samb/8/reb,blk|Luigi Suigo/7/pst,hnd|Carter Fisk/6/reb"],
"Michigan State":["Magic Johnson/11/pas,han,iq,clu|Mateen Cleaves/9/pas,clu|Steve Smith/10/mid,tre|Cassius Winston/10/pas,iq,tre|Miles Bridges/9/ath,fin",
 "Draymond Green/10/iq,pas,def,reb|Jaren Jackson Jr./9/blk,sht|Zach Randolph/9/pst,reb",
 "Jeremy Fears Jr./10/pas,han,iq|Coen Carr/9/ath,fin|Jasiah Jervis/8/ath,def|Kur Teng/7/tre|Jordan Scott/7/spd,def|Kaleb Glenn/7/mid",
 "Anton Bonke/8/blk,pst|Cam Ward/7/ath,blk|Jesse McCulloch/7/reb,str|Ethan Taylor/6/reb"],
"Arizona":["Mike Bibby/10/pas,han,clu|Sean Elliott/10/mid,fin|Steve Kerr/9/tre,iq|Gilbert Arenas/9/mid,han|Damon Stoudamire/9/han,tre,spd|Jason Terry/9/tre,clu",
 "Deandre Ayton/10/pst,reb,ath|Lauri Markkanen/9/sht,pst|Channing Frye/8/sht,blk",
 "Ivan Kharchenkov/8/tre,iq|Derek Dixon/8/tre,han|JJ Mandaquit/8/mid,fin|Caleb Holt/7/ath|Cameron Holmes/7/tre|Bryce James/6/def",
 "Motiejus Krivas/9/pst,reb,blk|Ugnius Jarusevicius/8/reb,str|Evan Otten/7/sht,hnd|Mabil Mawut/6/blk"],
"Houston":["Clyde Drexler/10/ath,fin,def|Marcus Sasser/10/tre,mid,def|Jamal Shead/9/def,pas,iq|LJ Cryer/9/tre,mid|Emanuel Sharp/8/tre,def",
 "Hakeem Olajuwon/11/blk,pst,idf,ath|Elvin Hayes/11/pst,reb,sht|J'Wan Roberts/8/idf,reb,str",
 "Dedan Thomas Jr./9/han,pas,spd|Delrecco Gillespie/8/def,ath|Braden East/8/tre,mid|Mercy Miller/7/tre,mid|Chase McCarty/7/def|Ikenna Alozie/7/ath",
 "Joseph Tugler/8/blk,idf,ath|Corey Hadnot II/8/reb,str|Arafan Diane/7/blk|Kordel Jefferson/6/reb"],
"Florida":["Bradley Beal/9/tre,mid|Jason Williams/9/pas,han|Mike Miller/9/tre,pas|Corey Brewer/8/def,ath",
 "Al Horford/10/pas,sht,iq|Joakim Noah/10/reb,blk,pas|David Lee/9/reb,hnd",
 "Boogie Fland/9/han,pas,spd|Urban Klavzar/7/tre|CJ Ingram/7/def,ath|Jones Lay/7/mid|Isaiah Brown/6/spd|Domen Petrovic/6/tre",
 "Alex Condon/9/pas,reb,hnd|Rueben Chinyelu/9/reb,blk,str|Thomas Haugh/9/sht,iq,hnd|Arturas Butajevas/7/reb"],
"Purdue":["Glenn Robinson/11/mid,fin,clu|Rick Mount/10/tre,mid|Carsen Edwards/10/tre,clu|Jaden Ivey/9/spd,ath,fin",
 "Zach Edey/11/pst,reb,str,blk,-ath|Caleb Swanigan/9/reb,pst|Joe Barry Carroll/9/pst,blk",
 "Omer Mayer/9/pas,tre,han|Caden Pierce/8/pas,reb,fin|CJ Cox/7/tre|Gicarri Harris/7/han,def|Jack Benter/7/mid|Antione West Jr./7/ath,def",
 "Daniel Jacobsen/8/blk,idf|Luke Ertel/7/sht,reb|Sinan Huan/7/pst,hnd|Raleigh Burgess/6/reb"],
"Auburn":["Chuck Person/9/tre,mid|Sharife Cooper/8/pas,han|Jabari Smith Jr./9/tre,def",
 "Charles Barkley/11/reb,str,hnd|Johni Broome/10/pst,reb,blk|Walker Kessler/9/blk,idf",
 "Tahaad Pettiford/9/han,spd,mid|Kevin Overton/8/mid,fin|George Kimble III/8/pas,han|Mantas Rubstavicius/8/tre,iq|Kolby King/7/tre,def|Adam Olsen/7/tre",
 "Owen Freeman/9/pst,reb,hnd|Narcisse Ngoy/8/blk,ath|Thomas Dowd/7/sht|Bukky Oboye/7/reb,str"],
"Indiana":["Isiah Thomas/11/pas,han,clu|Steve Alford/10/tre,mid|Victor Oladipo/9/def,ath|Calbert Cheaney/10/mid,fin",
 "Kent Benson/9/pst,reb|Cody Zeller/9/hnd,ath|Trayce Jackson-Davis/10/blk,hnd,pst",
 "Markus Burton/10/han,mid,spd,clu|Bryce Lindsay/8/tre,mid|Prince-Alexander Moody/7/han,pas|Vaughn Karvala/7/tre|Trevor Manhertz/7/ath,fin|Darren Harris/7/mid",
 "Samet Yigitoglu/9/pst,reb,blk|Aiden Sherrell/8/blk,sht|Sam Alexis/8/pst,ath|Ben Winker/6/reb"],
"Syracuse":["Carmelo Anthony/11/mid,fin,clu|Dave Bing/10/mid,fin|Sherman Douglas/9/pas,han|Gerry McNamara/9/tre,clu|Pearl Washington/9/han,pas",
 "Derrick Coleman/10/reb,pst,pas|Hakim Warrick/9/ath,hnd|Rony Seikaly/9/blk,reb",
 "Kiyan Anthony/9/mid,fin,tre|Sadiq White Jr./8/ath,mid|Garwey Dual/8/han,fin|Gavin Doty/7/tre,def|Luke Wilson/6/mid|Ryan Moesch/6/tre",
 "Amarri Monroe/7/reb,str|Aiden Tobiason/7/sht,blk|Francis Folefac/7/blk,reb|Tasman Goodrick/6/reb"],
"Louisville":["Darrell Griffith/10/ath,fin|Russ Smith/9/spd,def,mid|Donovan Mitchell/9/ath,def|Peyton Siva/8/pas,def",
 "Pervis Ellison/10/blk,pst|Montrezl Harrell/9/str,hnd|Gorgui Dieng/9/blk,idf",
 "Jackson Shelstad/9/han,pas,tre|Karter Knox/9/ath,fin,tre|Adrian Wooley/8/mid,fin|Seth Trimble/8/def,ath|De'Shayne Montgomery/7/tre",
 "Flory Bidunga/10/blk,reb,ath|Alvaro Folgueiras/8/sht,reb|Obinna Ekezie/7/ath,blk|Gabe Dynes/7/reb|Boyuan Zhang/6/blk"],
"Baylor":["Vinnie Johnson/9/mid,clu|Jared Butler/10/tre,clu,han|Davion Mitchell/9/def,han|Keyonte George/8/mid,tre|VJ Edgecombe/9/ath,def,fin",
 "Brian Skinner/8/blk,reb|Jonathan Motley/8/pst,reb",
 "Dylan Mingo/9/han,spd,mid|Kayden Mingo/8/mid,fin|Isaac Williams IV/8/tre,mid|Maikcol Perez/7/pas|Brett Decker Jr./7/tre|Elijah Williams/7/ath",
 "Juslin Bodo Bodo/7/reb,str|Evan Chatman/7/blk,reb|Tegra Makabu/7/blk,ath|Mayo Soyoye/6/reb"],
"Texas":["Kevin Durant/11/mid,tre,fin,clu|T.J. Ford/10/spd,pas,han|D.J. Augustin/9/pas,tre|Daniel Gibson/8/tre",
 "LaMarcus Aldridge/10/pst,sht|Myles Turner/9/blk,sht|Jarrett Allen/9/blk,reb|Mo Bamba/8/blk,-str",
 "Isaiah Johnson/9/han,tre,pas|Austin Goosby/9/han,fin,tre|Mikey Lewis/8/tre,mid|Elyjah Freeman/8/ath,fin|David Punch/8/def,tre|Amari Evans/7/spd",
 "Marcus Spears Jr./10/pst,ath,hnd,sht|Matas Vokietaitis/9/pst,hnd,reb|John Clark/7/reb,str|Lewis Obiorah/6/reb"],
"Memphis":["Penny Hardaway/11/pas,han,fin|Derrick Rose/10/spd,ath,fin|Tyreke Evans/9/fin,han|Elliot Perry/8/spd",
 "Keith Lee/9/reb,pst|Joey Dorsey/8/reb,str|Jalen Duren/9/reb,ath,str",
 "Luke Almodovar/8/spd,han,fin|William Whorton/8/mid,def|Jayden Reid/7/pas,han|Tylik Weeks/7/tre",
 "Corneilous Williams/7/reb,str|Julius Thedford/7/pst,reb|Nemanja Popovic/7/blk,sht|Zachary Davis/7/reb"],
"Creighton":["Kyle Korver/9/tre,iq|Doug McDermott/11/tre,mid,iq|Marcus Zegarowski/9/tre,pas|Trey Alexander/9/mid,han",
 "Paul Silas/9/reb,str|Ryan Kalkbrenner/10/blk,idf,hnd",
 "Austin Swartz/8/tre,mid|Jackson McAndrew/7/tre,def|Hudson Greer/7/tre|BJ Davis/7/han|Kayden Edwards/7/ath|Shane Thomas/7/fin",
 "Wes Enis/9/pst,sht,hnd|Jasen Green/8/reb,str|Oswin Erhunmwunse/8/blk,idf|Isaac Traudt/7/sht"],
"Saint Mary's":["Patty Mills/9/spd,tre|Matthew Dellavedova/9/pas,iq|Jordan Ford/8/tre",
 "Jock Landale/9/pst,hnd|Mitchell Saxen/8/blk,iq",
 "Joshua Dent/9/mid,tre,fin|Luke Fennell/7/tre|Sam Curvy/7/ath,fin|Rory Hawke/7/tre,def|Salih Altuntas/7/han|Jazz Gardner/6/tre",
 "Elijah Price/9/pst,reb,str|Thomas Ndong/7/blk,reb|Vangelis Zougris/7/reb,hnd|Mantas Juzenas/7/sht,reb"],
"Dayton":["Roger Brown/9/fin,ath|Scoochie Smith/8/pas,clu",
 "Obi Toppin/10/ath,hnd,sht|DaRon Holmes II/9/blk,pst",
 "Evan Dickey/8/mid,def|Landen Joseph/7/tre,han|Julian Washington/7/ath,fin|Jaron McKie/7/def|Tristian Ford/6/spd|Travis Perry/6/tre",
 "Amaël L'Etang/8/blk,idf|Malcolm Thomas/8/ath,reb|Grant Randall/7/reb,str|Jalen Haynes/7/pst"],
"Butler":["Gordon Hayward/9/mid,pas,iq|Shelvin Mack/9/mid,clu|Kellen Dunham/8/tre|Kelan Martin/8/mid,fin",
 "Matt Howard/8/pst,str|Andrew Smith/8/reb,idf",
 "Jalen Jackson/8/mid,han|Ethan McComb/7/tre|Jordan Ellerbee/7/def,ath|Christian Moore/7/mid|Treyson Anderson/7/tre|Samis Calderon/6/han",
 "Drayton Jones/8/blk,reb|Eduardo Klafke/7/reb,str|Samu Adler/7/sht,hnd|Marko Maric/7/pst,blk"],
"Davidson":["Stephen Curry/11/tre,mid,han,clu|Jason Richards/9/pas,han|Kellan Grady/8/tre|Jon Axel Gudmundsson/8/pas,iq",
 "Fred Hetzel/9/pst,sht|Luka Brajkovic/8/pst,pas",
 "John Carter Jr./8/tre,mid|Jackson Keith/8/mid,fin|Nick Janowski/8/tre,iq|Sam Brown/7/han,pas|Eetu Heinonen/7/tre|Tom Stoiber/7/tre,def|Malik Davis/6/ath",
 "Josh Scovens/8/reb,pst|Ian Platteeuw/8/pst,hnd,blk|Quadri Bashiru/7/reb,str"],
"VCU":["Eric Maynor/9/pas,clu|Troy Daniels/8/tre|Briante Weber/8/def,spd|Ace Baldwin Jr./8/def,pas",
 "Larry Sanders/9/blk,ath|Treveon Graham/8/hnd,str",
 "Brandon Jennings/8/def,pas|Torey Alston/8/mid,fin|Joshua Wyche/8/han,tre|Nyk Lewis/7/spd,def|Blake Harper/7/mid|Tyrell Ward/6/def",
 "Lazar Djokovic/8/blk,reb|Nyle Ralph-Beyer/8/reb,pst|Jordan Tillery/7/reb,blk|Michael Belle/7/reb,str"]
};
const CTAGS={E:['tre','mid','han','pas','spd','ath','def','fin','clu','iq'],L:['pst','reb','blk','idf','ath','str','sht','pas','hnd','iq']};
function hashS(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function genR(name,lvl,tags,pos){const tg=CTAGS[pos],st=tags.filter(x=>x&&x[0]!=='-'),wk=tags.filter(x=>x&&x[0]==='-').map(x=>x.slice(1));
 return tg.map((k,i)=>{const h=hashS(name+k)%100;let v=lvl-3+(h<30?0:h<75?1:2);const si=st.indexOf(k);if(si>=0)v=lvl+(si===0?1:h<50?0:1);if(wk.includes(k))v=lvl-5;return Math.max(2,Math.min(11,v))})}
/* unified attribute set (both positions): 0 Jump Shot, 1 Finishing, 2 Passing, 3 Handles, 4 Perimeter Defense, 5 Speed, 6 Bounce, 7 Size, 8 Basketball IQ, 9 Leadership/Clutch.
   Durability lives in C.dur. cvAttr converts the old position-specific ratings and keeps the rating sum (so the OVR does not move). */
const IMAP={E:[0,0,3,2,5,6,4,1,9,8],L:[1,7,6,4,6,7,0,2,1,8]};
function cvAttr(pos,o,nm){const q=x=>Math.round(x),r=Array(10).fill(0),j=(hashS((nm||'')+'sz')%3)-1;
 if(pos==='E'){r[0]=q(.6*o[0]+.4*o[1]);r[1]=o[7];r[2]=o[3];r[3]=o[2];r[4]=o[6];r[5]=o[4];r[6]=o[5];r[7]=q((o[0]+o[1])/2)-1+j;r[8]=o[9];r[9]=o[8]}
 else{r[0]=o[6];r[1]=q((o[0]+o[8])/2);r[2]=o[7];r[3]=q((o[7]+o[8])/2)-2;r[4]=q((o[3]+o[4])/2)-1;r[5]=o[4]-1;r[6]=q((o[4]+o[2])/2);r[7]=q((o[5]+o[1]+o[3])/3)+1+j;r[8]=o[9];r[9]=q((o[8]+o[9]+o[0])/3)}
 for(let i=0;i<10;i++)r[i]=Math.max(0,Math.min(11,r[i]));
 let d=o.slice(0,10).reduce((a,v)=>a+v,0)-r.reduce((a,v)=>a+v,0);const ord=pos==='E'?[9,1,0,6,2,3,8,5,4,7]:[1,6,9,4,0,2,3,8,5,7];
 for(let k=0;d!==0&&k<400;k++){const i=ord[k%10];if(d>0&&r[i]<11){r[i]++;d--}else if(d<0&&r[i]>0){r[i]--;d++}}
 /* spread over the full grade ladder (with + and −): nudge each rating by a fixed per-name amount and snap to the lowest value of a grade */
 return r.map((v,i)=>{if(v>=11)return 11;const tv=35+64*Math.max(0,Math.min(11,v+((hashS((nm||'')+'g'+i)%1000)/1000-.5)*.9))/11;
  let best=SNAPV[0];SNAPV.forEach(x=>{if(Math.abs(x-tv)<Math.abs(best-tv))best=x});return best>=99?11:+((best-35)*11/64).toFixed(4)})}
const SNAPV=[40,43,46,50,53,56,60,63,66,70,73,76,80,83,86,90,95,99];
const CP={};
Object.keys(CP_RAW).forEach(sc=>{const r=CP_RAW[sc],p=(s,pos)=>s?s.split('|').map(x=>{const[n,l,tg]=x.split('/');return{n,r:cvAttr(pos,genR(n,+l,(tg||'').split(','),pos),n)}}):[];
 CP[sc]={H:{E:p(r[0],'E'),L:p(r[1],'L')},C:{E:p(r[2],'E'),L:p(r[3],'L')}}});
