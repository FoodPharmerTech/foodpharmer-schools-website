import type { indianStates } from "./registration";

type State = (typeof indianStates)[number];

/**
 * Cities and larger towns suggested on the school forms, by state. Entries
 * are separated by commas. After a "|" come other names for the same place:
 * old names, other spellings and big-city localities people type instead.
 * Not a complete list: people can always type a place that isn't here.
 */
const lists: Record<State, string> = {
  "Andaman and Nicobar Islands":
    "Sri Vijaya Puram|Port Blair, Diglipur, Mayabunder, Rangat, Car Nicobar",
  "Andhra Pradesh":
    "Visakhapatnam|Vizag|Vishakhapatnam|Waltair, Vijayawada|Bezawada, Guntur, Nellore, Kurnool, Kadapa|Cuddapah, Rajamahendravaram|Rajahmundry, Kakinada|Cocanada, Tirupati, Anantapur|Ananthapur|Anantapuramu, Vizianagaram, Eluru, Ongole, Nandyal, Machilipatnam|Masulipatnam, Adoni, Tenali, Proddatur, Chittoor, Hindupur, Bhimavaram, Madanapalle, Guntakal, Srikakulam, Dharmavaram, Gudivada, Narasaraopet, Tadipatri, Tadepalligudem, Amaravati, Chilakaluripet, Kavali, Palakollu, Puttaparthi, Bapatla, Anakapalle",
  "Arunachal Pradesh":
    "Itanagar, Naharlagun, Pasighat, Tawang, Ziro, Bomdila, Tezu, Aalo|Along, Roing, Namsai, Changlang, Khonsa",
  Assam:
    "Guwahati|Gauhati|Dispur, Silchar, Dibrugarh, Jorhat, Nagaon|Nowgong, Tinsukia, Tezpur, Bongaigaon, Dhubri, Diphu, North Lakhimpur|Lakhimpur, Karimganj|Sribhumi, Sivasagar|Sibsagar, Goalpara, Barpeta, Golaghat, Kokrajhar, Nalbari, Mangaldoi, Hailakandi, Haflong, Morigaon",
  Bihar:
    "Patna, Gaya|Gayaji, Bhagalpur, Muzaffarpur, Darbhanga, Purnia|Purnea, Arrah|Ara, Begusarai, Katihar, Munger|Monghyr, Chhapra|Chapra, Bihar Sharif, Sasaram, Hajipur, Dehri, Siwan, Motihari, Nawada, Bagaha, Buxar, Kishanganj, Sitamarhi, Jamalpur, Jehanabad, Aurangabad, Bettiah, Madhubani, Samastipur, Saharsa, Gopalganj, Lakhisarai, Jamui, Supaul, Araria, Danapur, Bodh Gaya, Madhepura",
  Chandigarh: "Chandigarh|Chandigadh",
  Chhattisgarh:
    "Raipur, Bhilai|Bhilai Nagar, Bilaspur, Korba, Durg, Rajnandgaon, Raigarh, Jagdalpur, Ambikapur, Dhamtari, Mahasamund, Chirmiri, Kanker, Kawardha, Janjgir, Naya Raipur|Nava Raipur|Atal Nagar, Dalli Rajhara, Dongargarh",
  "Dadra and Nagar Haveli and Daman and Diu": "Daman, Diu, Silvassa",
  Delhi:
    "Delhi|New Delhi|Dilli|Dwarka|Rohini|Saket|Pitampura|Janakpuri|Vasant Kunj|Karol Bagh|Lajpat Nagar|Mayur Vihar|Laxmi Nagar|Shahdara|Najafgarh|Narela",
  Goa: "Panaji|Panjim, Margao|Madgaon, Vasco da Gama|Vasco, Mapusa, Ponda, Bicholim, Curchorem, Canacona, Calangute, Valpoi, Pernem, Quepem",
  Gujarat:
    "Ahmedabad|Amdavad|Ahmadabad, Surat, Vadodara|Baroda, Rajkot, Bhavnagar, Jamnagar, Gandhinagar, Junagadh, Gandhidham, Anand, Navsari, Morbi|Morvi, Nadiad, Surendranagar, Bharuch|Broach, Mehsana|Mahesana, Bhuj, Porbandar, Palanpur, Valsad|Bulsar, Vapi, Gondal, Veraval, Godhra, Patan, Kalol, Dahod, Botad, Amreli, Deesa, Jetpur, Ankleshwar, Himatnagar, Modasa, Dwarka, Vyara, Rajpipla, Bardoli, Khambhat, Vallabh Vidyanagar, Mundra",
  Haryana:
    "Gurugram|Gurgaon, Faridabad, Panipat, Ambala|Ambala Cantt|Ambala City, Yamunanagar|Yamuna Nagar|Jagadhri, Rohtak, Hisar|Hissar, Karnal, Sonipat|Sonepat, Panchkula, Bhiwani, Sirsa, Bahadurgarh, Jind, Thanesar, Kurukshetra, Kaithal, Rewari, Palwal, Hansi, Narnaul, Fatehabad, Jhajjar, Charkhi Dadri, Nuh|Mewat, Mahendragarh, Manesar, Tohana, Pinjore, Kalka, Dharuhera",
  "Himachal Pradesh":
    "Shimla|Simla, Dharamshala|Dharamsala, Solan, Mandi, Palampur, Baddi, Nahan, Paonta Sahib, Sundernagar, Chamba, Una, Kullu, Hamirpur, Bilaspur, Manali, Kangra, Nalagarh, Kasauli, Dalhousie, Keylong, Reckong Peo",
  "Jammu and Kashmir":
    "Srinagar, Jammu, Anantnag, Baramulla, Sopore, Kathua, Udhampur, Punch|Poonch, Rajouri, Pulwama, Kupwara, Budgam, Ganderbal, Doda, Kishtwar, Reasi, Katra, Samba, Bandipora, Shopian, Kulgam, Ramban",
  Jharkhand:
    "Ranchi, Jamshedpur|Tatanagar|Tata Nagar, Dhanbad, Bokaro Steel City|Bokaro, Deoghar, Hazaribagh, Giridih, Ramgarh, Medininagar|Daltonganj|Palamu, Phusro, Chirkunda, Chaibasa, Dumka, Gumla, Koderma|Jhumri Telaiya, Lohardaga, Sahibganj, Pakur, Godda, Garhwa, Chatra, Simdega, Khunti",
  Karnataka:
    "Bengaluru|Bangalore|Whitefield|Yelahanka|Koramangala|Jayanagar|Electronic City, Mysuru|Mysore, Mangaluru|Mangalore, Hubballi|Hubli, Dharwad|Dharwar, Belagavi|Belgaum, Kalaburagi|Gulbarga, Davanagere|Davangere, Ballari|Bellary, Vijayapura|Bijapur, Shivamogga|Shimoga, Tumakuru|Tumkur, Raichur, Bidar, Hosapete|Hospet, Hassan, Gadag, Udupi, Chitradurga, Kolar, Mandya, Chikkamagaluru|Chikmagalur, Bagalkot|Bagalkote, Manipal, Karwar, Sirsi, Haveri, Koppal, Ramanagara|Ramanagaram, Chikkaballapur|Chikballapur, Chamarajanagar, Yadgir, Madikeri|Mercara, Bhadravathi, Devanahalli, Doddaballapur, Hosakote|Hoskote, Anekal, Puttur, Kundapura|Kundapur, Gokak",
  Kerala:
    "Thiruvananthapuram|Trivandrum, Kochi|Cochin|Ernakulam, Kozhikode|Calicut, Thrissur|Trichur, Kollam|Quilon, Alappuzha|Alleppey, Kannur|Cannanore, Palakkad|Palghat, Kottayam, Malappuram, Manjeri, Thalassery|Tellicherry, Ponnani, Vatakara|Badagara, Kanhangad, Kasaragod|Kasargod, Pathanamthitta, Kayamkulam, Thiruvalla|Tiruvalla, Changanassery, Aluva|Alwaye, Perinthalmanna, Kalpetta, Sulthan Bathery|Sultan Bathery, Thodupuzha, Munnar, Guruvayur, Angamaly, Muvattupuzha, Neyyattinkara, Attingal, Tirur, Ottapalam, Idukki, Chalakudy",
  Ladakh: "Leh, Kargil",
  Lakshadweep: "Kavaratti, Agatti, Minicoy, Andrott, Amini",
  "Madhya Pradesh":
    "Indore, Bhopal, Jabalpur|Jubbulpore, Gwalior, Ujjain, Sagar|Saugor, Dewas, Satna, Ratlam, Rewa, Katni|Murwara, Singrauli, Burhanpur, Khandwa, Bhind, Chhindwara, Guna, Shivpuri, Vidisha, Chhatarpur, Damoh, Mandsaur, Khargone, Neemuch, Pithampur, Narmadapuram|Hoshangabad, Itarsi, Sehore, Betul, Seoni, Datia, Nagda, Morena, Dhar, Balaghat, Tikamgarh, Shahdol, Mhow|Dr Ambedkar Nagar, Raisen, Harda, Barwani, Mandla, Panna, Sidhi, Shajapur, Ashoknagar, Narsinghpur",
  Maharashtra:
    "Mumbai|Bombay|Andheri|Bandra|Borivali|Dadar|Goregaon|Malad|Kandivali|Mulund|Ghatkopar|Chembur|Powai|Kurla|Juhu|Colaba|Dahisar|Santacruz|Vile Parle, Navi Mumbai|New Bombay|Vashi|Nerul|Kharghar|Belapur|Airoli, Pune|Poona|Hadapsar|Kothrud|Wagholi|Hinjewadi|Hinjawadi, Pimpri-Chinchwad|Pimpri|Chinchwad|PCMC, Thane|Thana, Nagpur, Nashik|Nasik, Chhatrapati Sambhajinagar|Aurangabad|Sambhajinagar, Solapur|Sholapur, Kolhapur, Amravati|Amraoti, Nanded, Sangli, Miraj, Jalgaon, Akola, Latur, Dhule|Dhulia, Ahilyanagar|Ahmednagar|Ahmadnagar, Chandrapur, Parbhani, Ichalkaranji, Jalna, Kalyan, Dombivli|Dombivali, Ulhasnagar, Ambernath|Ambarnath, Badlapur, Bhiwandi, Mira-Bhayandar|Mira Road|Bhayandar|Bhayander, Vasai-Virar|Vasai|Virar|Nalasopara|Nallasopara, Panvel, Satara, Karad, Ratnagiri, Beed|Bid, Dharashiv|Osmanabad, Gondia|Gondiya, Wardha, Yavatmal, Malegaon, Bhusawal, Baramati, Buldhana|Buldana, Washim, Hingoli, Nandurbar, Palghar, Boisar, Alibag|Alibaug, Lonavala, Khopoli, Karjat, Shirdi, Sindhudurg, Sawantwadi, Bhandara, Gadchiroli, Panchgani, Mahabaleshwar, Chakan, Talegaon Dabhade|Talegaon, Pandharpur, Barshi, Udgir",
  Manipur:
    "Imphal, Thoubal, Bishnupur, Churachandpur, Ukhrul, Kakching, Senapati, Tamenglong, Moreh",
  Meghalaya:
    "Shillong, Tura, Jowai, Nongstoin, Nongpoh, Williamnagar, Baghmara, Cherrapunji|Sohra",
  Mizoram:
    "Aizawl|Aizwal, Lunglei, Champhai, Serchhip, Kolasib, Saiha|Siaha, Lawngtlai, Mamit",
  Nagaland:
    "Kohima, Dimapur, Mokokchung, Tuensang, Wokha, Zunheboto, Mon, Phek, Chumoukedima|Chumukedima, Kiphire",
  Odisha:
    "Bhubaneswar|Bhubaneshwar, Cuttack, Rourkela, Brahmapur|Berhampur, Sambalpur, Puri|Jagannath Puri, Balasore|Baleswar, Bhadrak, Baripada, Jharsuguda, Jeypore, Bargarh, Rayagada, Balangir|Bolangir, Bhawanipatna, Dhenkanal, Angul, Barbil, Kendujhar|Keonjhar, Paradip|Paradeep, Jajpur, Kendrapara, Koraput, Sundargarh, Khordha|Khurda, Phulbani, Talcher, Nabarangpur",
  Puducherry: "Puducherry|Pondicherry|Pondy, Karaikal, Mahe, Yanam",
  Punjab:
    "Ludhiana, Amritsar, Jalandhar|Jullundur, Patiala, Bathinda|Bhatinda, Mohali|SAS Nagar|Sahibzada Ajit Singh Nagar, Hoshiarpur, Batala, Pathankot, Moga, Abohar, Malerkotla, Khanna, Phagwara, Muktsar|Sri Muktsar Sahib, Barnala, Rajpura, Firozpur|Ferozepur, Kapurthala, Faridkot, Sangrur, Zirakpur, Fazilka, Gurdaspur, Rupnagar|Ropar, Mansa, Tarn Taran, Kharar, Nawanshahr, Fatehgarh Sahib, Sirhind, Nabha, Sunam, Jagraon, Dera Bassi",
  Rajasthan:
    "Jaipur, Jodhpur, Kota, Bikaner, Ajmer, Udaipur, Bhilwara, Alwar, Bharatpur, Sikar, Pali, Sri Ganganagar|Ganganagar|Shri Ganganagar, Hanumangarh, Beawar, Tonk, Kishangarh, Jhunjhunu, Churu, Barmer, Jaisalmer, Nagaur, Sawai Madhopur, Bundi, Chittorgarh|Chittaurgarh, Banswara, Baran, Jhalawar, Dausa, Dholpur, Sirohi, Mount Abu, Abu Road, Rajsamand, Dungarpur, Karauli, Bhiwadi, Pilani, Neem Ka Thana, Balotra, Sujangarh, Gangapur City, Hindaun, Jalore, Pushkar, Pratapgarh, Nathdwara, Nokha, Phalodi, Didwana, Makrana, Behror, Neemrana",
  Sikkim:
    "Gangtok, Namchi, Gyalshing|Geyzing, Mangan, Rangpo, Singtam, Pakyong, Jorethang",
  "Tamil Nadu":
    "Chennai|Madras|Tambaram|Velachery|Anna Nagar|Adyar, Coimbatore|Kovai, Madurai, Tiruchirappalli|Trichy|Tiruchi|Trichinopoly, Salem, Tirunelveli|Nellai, Tiruppur|Tirupur, Vellore, Erode, Thoothukudi|Tuticorin, Dindigul, Thanjavur|Tanjore, Ranipet, Sivakasi, Karur, Udhagamandalam|Ooty|Ootacamund, Hosur, Nagercoil, Kanchipuram|Kancheepuram|Conjeevaram, Kumbakonam, Cuddalore, Tiruvannamalai|Thiruvannamalai, Pollachi, Rajapalayam, Pudukkottai, Neyveli, Nagapattinam, Viluppuram|Villupuram, Tiruvallur|Thiruvallur, Chengalpattu|Chingleput, Avadi, Ambur, Karaikudi, Namakkal, Tiruvarur, Theni, Krishnagiri, Dharmapuri, Ramanathapuram|Ramnad, Virudhunagar, Kanyakumari|Cape Comorin, Coonoor, Kodaikanal, Mayiladuthurai|Mayavaram, Perambalur, Ariyalur, Sivaganga, Tenkasi, Mettupalayam, Rameswaram, Tiruchengode, Yercaud, Arakkonam, Kallakurichi, Tirupathur",
  Telangana:
    "Hyderabad|Gachibowli|Kukatpally|Hitech City|Madhapur|Kondapur|Miyapur|Uppal|LB Nagar, Secunderabad|Sikandrabad, Warangal, Hanamkonda|Hanumakonda, Nizamabad, Karimnagar, Khammam, Ramagundam, Mahabubnagar|Mahbubnagar|Palamuru, Nalgonda, Adilabad, Suryapet, Miryalaguda, Siddipet, Jagtial, Mancherial, Sangareddy, Kothagudem, Bhongir, Vikarabad, Kamareddy, Medak, Wanaparthy, Zaheerabad, Medchal, Shamshabad, Nirmal, Jangaon",
  Tripura:
    "Agartala, Udaipur, Dharmanagar, Kailashahar, Belonia, Khowai, Ambassa, Teliamura, Bishalgarh, Sabroom",
  "Uttar Pradesh":
    "Lucknow|Lakhnau|Gomti Nagar, Kanpur|Cawnpore, Ghaziabad|Indirapuram|Vaishali, Noida|New Okhla, Greater Noida|Gr Noida|Noida Extension, Agra, Varanasi|Banaras|Benares|Kashi, Meerut, Prayagraj|Allahabad, Bareilly|Bareli, Aligarh, Moradabad, Saharanpur, Gorakhpur, Ayodhya|Faizabad, Firozabad, Jhansi, Muzaffarnagar, Mathura, Vrindavan, Rampur, Shahjahanpur, Farrukhabad|Fatehgarh, Hapur, Etawah, Mirzapur, Bulandshahr|Bulandshahar, Sambhal, Amroha, Hardoi, Fatehpur, Raebareli|Rae Bareli, Orai, Sitapur, Bahraich, Unnao, Jaunpur, Lakhimpur Kheri|Lakhimpur, Hathras, Banda, Pilibhit, Barabanki, Khurja, Gonda, Mainpuri, Lalitpur, Etah, Deoria, Ghazipur, Sultanpur, Azamgarh, Bijnor, Basti, Ballia, Mau, Budaun|Badaun, Pratapgarh, Kannauj, Modinagar, Loni, Chandauli, Bhadohi, Robertsganj|Sonbhadra, Renukoot, Shamli, Baghpat, Kasganj, Najibabad, Akbarpur, Balrampur, Mahoba, Hamirpur, Auraiya, Chitrakoot, Padrauna|Kushinagar",
  Uttarakhand:
    "Dehradun|Dehra Dun, Haridwar|Hardwar, Haldwani, Roorkee, Rudrapur, Kashipur, Rishikesh, Nainital, Mussoorie, Almora, Pithoragarh, Pauri, Srinagar, Kotdwar, Ramnagar, Tehri|New Tehri, Uttarkashi, Bageshwar, Champawat, Gopeshwar, Joshimath|Jyotirmath, Khatima, Sitarganj, Ranikhet, Rudraprayag, Vikasnagar, Lansdowne",
  "West Bengal":
    "Kolkata|Calcutta|Salt Lake|Bidhannagar|New Town|Ballygunge|Behala|Garia, Howrah|Haora, Siliguri, Durgapur, Asansol, Bardhaman|Burdwan, Malda|English Bazar, Baharampur|Berhampore, Habra, Kharagpur, Shantipur, Dankuni, Ranaghat, Haldia, Raiganj, Krishnanagar, Nabadwip, Medinipur|Midnapore, Jalpaiguri, Balurghat, Basirhat, Bankura, Chakdaha, Darjeeling, Alipurduar, Purulia, Bangaon, Cooch Behar|Koch Bihar, Barasat, Barrackpore, Kalyani, Dum Dum, Chandannagar|Chandernagore, Serampore|Srirampur, Chinsurah|Chuchura|Hooghly, Kalimpong, Kurseong, Tamluk, Contai|Kanthi, Bolpur|Santiniketan, Suri, Rampurhat, Arambagh, Diamond Harbour, Baruipur, Rajarhat, Jhargram",
};

export type City = { name: string; aliases: string[] };

const parsed = new Map<string, City[]>();

/** The listed cities of one state, in the order above (biggest first). */
export function citiesIn(state: string): City[] {
  const hit = parsed.get(state);
  if (hit) return hit;
  const raw = state in lists ? lists[state as State] : "";
  const cities = raw
    ? raw.split(",").map((entry) => {
        const [name, ...aliases] = entry.split("|").map((s) => s.trim());
        return { name, aliases };
      })
    : [];
  parsed.set(state, cities);
  return cities;
}
