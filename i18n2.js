/* round-2 strings (extends I18N in place) */
(()=>{const E=I18N.en,I=I18N.it;
const ad=(o,k,add)=>{if(Array.isArray(o[k]))o[k].push(...add);else Object.assign(o[k],add)};
ad(E,'hairN',['Crew cut','Taper','Low fade','High fade','Burst fade','Quiff','Side part','Coils','Afro puff','Box braids','Locs bun','Lob','Wavy long','Man bun','Half-up','Pigtails','Zig-zag part']);
ad(I,'hairN',['Crew cut','Taper','Sfumatura bassa','Sfumatura alta','Burst fade','Ciuffo','Riga laterale','Coils','Puff afro','Box braids','Chignon di locks','Lob','Lunghi mossi','Man bun','Mezza coda','Codini','Riga a zig-zag']);
ad(E,'accN',['Ankle brace','Calf sleeve','Bracelet','Watch']);ad(I,'accN',['Cavigliera','Calzettone a compressione','Bracciale','Orologio']);
ad(E,'tatN',{amor:'Amor fati',arrowsband:'Arrow band',ballfire:'Flaming ball',barcode:'Barcode',bead:'Beads',believe:'Believe',brotherhood:'Brotherhood',butterfly:'Butterfly',carpe:'Carpe diem',champion:'Champion',chess:'Chess',chevron:'Chevrons',custom:'Your text',diamonds:'Diamonds',dove:'Dove',dream:'Dream',eagle:'Eagle',goat:'Goat',goatw:'G.O.A.T.',godfirst:'God first',grace:'Grace',hope:'Hope',hourglass:'Hourglass',humble:'Humble',hunger:'Hunger',infinity:'Infinity',jersey:'Jersey',key:'Key',kings:'Kings',lion:'Lion',love:'Love',maori:'Maori',memento:'Memento mori',nofear:'No fear',owl:'Owl',palm:'Palm',pulse:'Pulse',pyramid:'Pyramid',respect:'Respect',rope:'Rope',rosary:'Rosary',scales:'Scales',sleevecircuit:'Circuit sleeve',sleevemandala:'Mandala sleeve',sleevescales:'Scale sleeve',sleevestars:'Starry sleeve',sleevethorns:'Thorn sleeve',spade:'Spade',stitch:'Stitches',strong:'Strong',sun:'Sun',thorns:'Thorns',trophy:'Trophy',wavesband:'Wave band',wolf:'Wolf',yinyang:'Yin yang'});
ad(I,'tatN',{amor:'Amor fati',arrowsband:'Fascia di frecce',ballfire:'Pallone infuocato',barcode:'Codice a barre',bead:'Perline',believe:'Believe',brotherhood:'Fratellanza',butterfly:'Farfalla',carpe:'Carpe diem',champion:'Campione',chess:'Scacchi',chevron:'Chevron',custom:'Il tuo testo',diamonds:'Rombi',dove:'Colomba',dream:'Dream',eagle:'Aquila',goat:'Capra',goatw:'G.O.A.T.',godfirst:'Dio prima di tutto',grace:'Grazia',hope:'Speranza',hourglass:'Clessidra',humble:'Umiltà',hunger:'Fame',infinity:'Infinito',jersey:'Maglia',key:'Chiave',kings:'Re',lion:'Leone',love:'Amore',maori:'Maori',memento:'Memento mori',nofear:'Nessuna paura',owl:'Gufo',palm:'Palma',pulse:'Battito',pyramid:'Piramide',respect:'Rispetto',rope:'Corda',rosary:'Rosario',scales:'Squame',sleevecircuit:'Manica circuito',sleevemandala:'Manica mandala',sleevescales:'Manica a squame',sleevestars:'Manica stellata',sleevethorns:'Manica di spine',spade:'Picche',stitch:'Cuciture',strong:'Forte',sun:'Sole',thorns:'Spine',trophy:'Trofeo',wavesband:'Fascia a onde',wolf:'Lupo',yinyang:'Yin yang'});
const both=(k,e,i)=>{E[k]=e;I[k]=i};
both('ctSt','Guaranteed starter','Titolare garantito');both('ctNt','No-trade clause','Clausola no trade');
both('faNeg','Tap an offer to negotiate. Every change costs patience (15–20% of the time, 1 extra), and a team with none left pulls its offer.','Tocca un’offerta per trattare. Ogni modifica costa pazienza (con il 15–20% di probabilità 1 in più) e una squadra che la finisce ritira l’offerta.');
both('faPat','Patience','Pazienza');both('faSal','Salary','Stipendio');both('faYrs','Years','Anni');
both('faCost',v=>`costs ${v.n} patience`,v=>`costa ${v.n} di pazienza`);both('faRisk','the team would walk away','la squadra se ne andrebbe');both('faMore',v=>`The ${v.t} got irritated: 1 extra patience lost.`,v=>`I ${v.t} si sono irritati: persa 1 pazienza in più.`);both('lt_look','Look','Aspetto');both('faOn','Included','Incluso');both('faOff','Add','Aggiungi');
both('faHint','Starter: at least 27 minutes a game. No-trade: no forced trades or trade events.','Titolare: almeno 27 minuti a partita. No trade: niente cessioni forzate né eventi di scambio.');
both('faSign','Sign this contract','Firma questo contratto');both('faWd','Offer withdrawn','Offerta ritirata');
both('faGone',v=>`The ${v.t} ran out of patience and pulled their offer. Pick another contract.`,v=>`I ${v.t} hanno perso la pazienza e hanno ritirato l’offerta. Scegli un altro contratto.`);
both('faLast','This is your last offer on the table: no more changes.','È l’ultima offerta rimasta: non si può più trattare.');
both('tsN',{nature:'Nature',animals:'Animals',spirit:'Spirit',court:'Basketball',dark:'Dark & classic',geo:'Geometry',ethnic:'Ethnic',lines:'Lines',pattern:'Patterns',sleeves:'Sleeves',words:'Words',numbers:'Numbers',custom:'Your text'},
 {nature:'Natura',animals:'Animali',spirit:'Spirito',court:'Basket',dark:'Oscuri e classici',geo:'Geometria',ethnic:'Etnici',lines:'Linee',pattern:'Motivi',sleeves:'Maniche',words:'Parole',numbers:'Numeri',custom:'Il tuo testo'});
both('hgN',{short:'Short & classic',fade:'Fades & cuts',curly:'Curly & afro',braid:'Braids & locs',long:'Long & tied'},{short:'Corti e classici',fade:'Sfumature e tagli',curly:'Ricci e afro',braid:'Trecce e locks',long:'Lunghi e raccolti'});
both('hlN',['Natural','Widow’s peak','Low','Receding','Sharp line'],['Naturale','A punta','Bassa','Stempiata','Linea netta']);
both('hmN',['None','Streaks','Frosted top','Dipped ends','Two-tone'],['Nessuna','Mèche','Punte chiare in alto','Punte tinte','Bicolore']);
both('acN',{hair_st:'Style',hair_hc:'Colour',hair_hl:'Hairline',hair_hm:'Highlights',hair_bd:'Facial hair',tat_z:'Zone',tat_d:'Designs',tat_t:'Custom text',tat_i:'Ink & size',g_head:'Head',g_arm:'Arms',g_leg:'Legs & socks',g_foot:'Shoes',g_neck:'Neck & jewelry',g_col:'Gear colour'},
 {hair_st:'Stile',hair_hc:'Colore',hair_hl:'Attaccatura',hair_hm:'Mèche',hair_bd:'Barba e baffi',tat_z:'Zona',tat_d:'Disegni',tat_t:'Testo personalizzato',tat_i:'Inchiostro e misura',g_head:'Testa',g_arm:'Braccia',g_leg:'Gambe e calzini',g_foot:'Scarpe',g_neck:'Collo e gioielli',g_col:'Colore accessori'});
both('bdgN',{mus:'Moustaches',goat:'Goatees',full:'Beards',side:'Sideburns',stub:'Stubble'},{mus:'Baffi',goat:'Pizzetti',full:'Barbe',side:'Basette',stub:'Barbetta'});
both('bsN',['Classic','Thin','Double','Sweatband','Bandana','Wrap','Du-rag'],['Classica','Sottile','Doppia','Spugna','Bandana','Fascia annodata','Durag']);
both('slN',['Mid','Low','High','Crew'],['Medi','Bassi','Alti','Fino al polpaccio']);
both('cstN',['Thin','Rope','Cuban'],['Sottile','A corda','A maglie']);
both('cpN',['Ball','Cross','Bar','Hoop','None'],['Sfera','Croce','Barretta','Canestro','Nessuno']);
both('csN',['Gold','Silver','Rose gold','Black'],['Oro','Argento','Oro rosa','Nero']);
both('taN',['Fresh','Faded','Old'],['Nuovo','Sbiadito','Vecchio']);
both('tfN',['Script','Serif','Block','Typewriter'],['Corsivo','Serif','Stampatello','Macchina da scrivere']);
both('lk_hl','Hairline','Attaccatura');both('lk_hm','Highlights','Mèche');both('lk_hc2','Highlight colour','Colore mèche');
both('lk_bs','Headband style','Stile fascia');both('lk_gc','Colour of sleeves, pads & braces (first = team colour)','Colore di manicotti, ginocchiere e cavigliere (il primo = colore squadra)');
both('lk_sk','Sock colour','Colore calzini');both('lk_sl','Sock length','Lunghezza calzini');both('lk_so','Sole colour','Colore suola');
both('lk_cs','Metal','Metallo');both('lk_cp','Pendant','Ciondolo');both('lk_cst','Chain style','Tipo di catena');both('lk_tt','Write your own text (max 14)','Scrivi il tuo testo (max 14)');both('lk_tf','Lettering','Carattere');both('lk_ta','Ageing','Invecchiamento');
both('lk_shoe2','Shoe colour','Colore scarpe');both('lk_band2','Headband colour','Colore fascia');
})();
