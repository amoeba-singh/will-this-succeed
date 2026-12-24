# Verify stations (task H-01)

`src/data/stations.json` was written from general knowledge and is **unverified**. Ride times are rough
estimates (about 2.4 minutes per stop plus about 6 minutes for each change of train). Please check each
line below against the official timetable or route map, then in the JSON fix the name/order/minutes and
set `"verified": true` for entries you confirmed. Finally remove the "nothing is marked verified yet"
expectation in `src/scenes/stationPicker/stationData.test.ts`.

**Not included yet (add after verifying):** Metro Line 3, Monorail, Trans-Harbour line, Central line
beyond Badlapur, the Kasara and Karjat/Khopoli branches. People on those can pick "Other / by road".

Generated from 147 stations. Verified so far: 0.

## Western (37)

| ✓   | #   | Station        | Est. min to Goregaon | Change at |
| --- | --- | -------------- | -------------------- | --------- |
| ☐   | 1   | Churchgate     | 43                   |           |
| ☐   | 2   | Marine Lines   | 41                   |           |
| ☐   | 3   | Charni Road    | 38                   |           |
| ☐   | 4   | Grant Road     | 36                   |           |
| ☐   | 5   | Mumbai Central | 34                   |           |
| ☐   | 6   | Mahalaxmi      | 31                   |           |
| ☐   | 7   | Lower Parel    | 29                   |           |
| ☐   | 8   | Prabhadevi     | 26                   |           |
| ☐   | 9   | Dadar          | 24                   |           |
| ☐   | 10  | Matunga Road   | 22                   |           |
| ☐   | 11  | Mahim Junction | 19                   |           |
| ☐   | 12  | Bandra         | 17                   |           |
| ☐   | 13  | Khar Road      | 14                   |           |
| ☐   | 14  | Santacruz      | 12                   |           |
| ☐   | 15  | Vile Parle     | 10                   |           |
| ☐   | 16  | Andheri        | 7                    |           |
| ☐   | 17  | Jogeshwari     | 5                    |           |
| ☐   | 18  | Ram Mandir     | 2                    |           |
| ☐   | 19  | Goregaon       | 0                    |           |
| ☐   | 20  | Malad          | 2                    |           |
| ☐   | 21  | Kandivali      | 5                    |           |
| ☐   | 22  | Borivali       | 7                    |           |
| ☐   | 23  | Dahisar        | 10                   |           |
| ☐   | 24  | Mira Road      | 12                   |           |
| ☐   | 25  | Bhayandar      | 14                   |           |
| ☐   | 26  | Naigaon        | 17                   |           |
| ☐   | 27  | Vasai Road     | 19                   |           |
| ☐   | 28  | Nalasopara     | 22                   |           |
| ☐   | 29  | Virar          | 24                   |           |
| ☐   | 30  | Vaitarna       | 30                   |           |
| ☐   | 31  | Saphale        | 37                   |           |
| ☐   | 32  | Kelve Road     | 43                   |           |
| ☐   | 33  | Palghar        | 50                   |           |
| ☐   | 34  | Umroli         | 56                   |           |
| ☐   | 35  | Boisar         | 62                   |           |
| ☐   | 36  | Vangaon        | 69                   |           |
| ☐   | 37  | Dahanu Road    | 75                   |           |

## Central (30)

| ✓   | #   | Station                              | Est. min to Goregaon | Change at |
| --- | --- | ------------------------------------ | -------------------- | --------- |
| ☐   | 1   | Chhatrapati Shivaji Maharaj Terminus | 48                   | Dadar     |
| ☐   | 2   | Masjid                               | 46                   | Dadar     |
| ☐   | 3   | Sandhurst Road                       | 43                   | Dadar     |
| ☐   | 4   | Byculla                              | 40                   | Dadar     |
| ☐   | 5   | Chinchpokli                          | 38                   | Dadar     |
| ☐   | 6   | Currey Road                          | 35                   | Dadar     |
| ☐   | 7   | Parel                                | 33                   | Dadar     |
| ☐   | 8   | Dadar                                | 30                   |           |
| ☐   | 9   | Matunga                              | 33                   | Dadar     |
| ☐   | 10  | Sion                                 | 35                   | Dadar     |
| ☐   | 11  | Kurla                                | 38                   | Dadar     |
| ☐   | 12  | Vidyavihar                           | 40                   | Dadar     |
| ☐   | 13  | Ghatkopar                            | 43                   | Dadar     |
| ☐   | 14  | Vikhroli                             | 46                   | Dadar     |
| ☐   | 15  | Kanjurmarg                           | 48                   | Dadar     |
| ☐   | 16  | Bhandup                              | 51                   | Dadar     |
| ☐   | 17  | Nahur                                | 53                   | Dadar     |
| ☐   | 18  | Mulund                               | 56                   | Dadar     |
| ☐   | 19  | Thane                                | 59                   | Dadar     |
| ☐   | 20  | Kalva                                | 61                   | Dadar     |
| ☐   | 21  | Mumbra                               | 64                   | Dadar     |
| ☐   | 22  | Diva                                 | 66                   | Dadar     |
| ☐   | 23  | Kopar                                | 69                   | Dadar     |
| ☐   | 24  | Dombivli                             | 72                   | Dadar     |
| ☐   | 25  | Thakurli                             | 74                   | Dadar     |
| ☐   | 26  | Kalyan                               | 77                   | Dadar     |
| ☐   | 27  | Vithalwadi                           | 79                   | Dadar     |
| ☐   | 28  | Ulhasnagar                           | 82                   | Dadar     |
| ☐   | 29  | Ambernath                            | 85                   | Dadar     |
| ☐   | 30  | Badlapur                             | 87                   | Dadar     |

## Harbour (35)

| ✓   | #   | Station                              | Est. min to Goregaon | Change at   |
| --- | --- | ------------------------------------ | -------------------- | ----------- |
| ☐   | 1   | Chhatrapati Shivaji Maharaj Terminus | 41                   |             |
| ☐   | 2   | Masjid                               | 38                   |             |
| ☐   | 3   | Sandhurst Road                       | 36                   |             |
| ☐   | 4   | Dockyard Road                        | 34                   |             |
| ☐   | 5   | Reay Road                            | 31                   |             |
| ☐   | 6   | Cotton Green                         | 29                   |             |
| ☐   | 7   | Sewri                                | 26                   |             |
| ☐   | 8   | Wadala Road                          | 24                   |             |
| ☐   | 9   | King's Circle                        | 22                   |             |
| ☐   | 10  | Mahim Junction                       | 19                   |             |
| ☐   | 11  | Bandra                               | 17                   |             |
| ☐   | 12  | Khar Road                            | 14                   |             |
| ☐   | 13  | Santacruz                            | 12                   |             |
| ☐   | 14  | Vile Parle                           | 10                   |             |
| ☐   | 15  | Andheri                              | 7                    |             |
| ☐   | 16  | Jogeshwari                           | 5                    |             |
| ☐   | 17  | Ram Mandir                           | 2                    |             |
| ☐   | 18  | Goregaon                             | 0                    |             |
| ☐   | 19  | Guru Tegh Bahadur Nagar              | 32                   | Wadala Road |
| ☐   | 20  | Chunabhatti                          | 35                   | Wadala Road |
| ☐   | 21  | Kurla                                | 38                   | Wadala Road |
| ☐   | 22  | Tilak Nagar                          | 40                   | Wadala Road |
| ☐   | 23  | Chembur                              | 42                   | Wadala Road |
| ☐   | 24  | Govandi                              | 45                   | Wadala Road |
| ☐   | 25  | Mankhurd                             | 48                   | Wadala Road |
| ☐   | 26  | Vashi                                | 50                   | Wadala Road |
| ☐   | 27  | Sanpada                              | 52                   | Wadala Road |
| ☐   | 28  | Juinagar                             | 55                   | Wadala Road |
| ☐   | 29  | Nerul                                | 58                   | Wadala Road |
| ☐   | 30  | Seawoods-Darave                      | 60                   | Wadala Road |
| ☐   | 31  | CBD Belapur                          | 62                   | Wadala Road |
| ☐   | 32  | Kharghar                             | 65                   | Wadala Road |
| ☐   | 33  | Mansarovar                           | 68                   | Wadala Road |
| ☐   | 34  | Khandeshwar                          | 70                   | Wadala Road |
| ☐   | 35  | Panvel                               | 72                   | Wadala Road |

## Metro (43)

| ✓   | #   | Station                          | Est. min to Goregaon | Change at |
| --- | --- | -------------------------------- | -------------------- | --------- |
| ☐   | 1   | Versova (Line 1)                 | 20                   | Andheri   |
| ☐   | 2   | D N Nagar (Line 1)               | 18                   | Andheri   |
| ☐   | 3   | Azad Nagar (Line 1)              | 15                   | Andheri   |
| ☐   | 4   | Andheri (Line 1)                 | 13                   |           |
| ☐   | 5   | Western Express Highway (Line 1) | 15                   | Andheri   |
| ☐   | 6   | Chakala (J B Nagar) (Line 1)     | 18                   | Andheri   |
| ☐   | 7   | Airport Road (Line 1)            | 20                   | Andheri   |
| ☐   | 8   | Marol Naka (Line 1)              | 22                   | Andheri   |
| ☐   | 9   | Saki Naka (Line 1)               | 24                   | Andheri   |
| ☐   | 10  | Asalpha (Line 1)                 | 26                   | Andheri   |
| ☐   | 11  | Jagruti Nagar (Line 1)           | 29                   | Andheri   |
| ☐   | 12  | Ghatkopar (Line 1)               | 31                   | Andheri   |
| ☐   | 13  | Dahisar East (Line 2A)           | 27                   |           |
| ☐   | 14  | Anand Nagar (Line 2A)            | 25                   |           |
| ☐   | 15  | Kandarpada (Line 2A)             | 23                   |           |
| ☐   | 16  | Mandapeshwar (Line 2A)           | 21                   |           |
| ☐   | 17  | Eksar (Line 2A)                  | 19                   |           |
| ☐   | 18  | Borivali West (Line 2A)          | 17                   |           |
| ☐   | 19  | Pahadi Eksar (Line 2A)           | 15                   |           |
| ☐   | 20  | Kandivali West (Line 2A)         | 13                   |           |
| ☐   | 21  | Dahanukarwadi (Line 2A)          | 10                   |           |
| ☐   | 22  | Valnai (Line 2A)                 | 8                    |           |
| ☐   | 23  | Malad West (Line 2A)             | 6                    |           |
| ☐   | 24  | Lower Malad (Line 2A)            | 4                    |           |
| ☐   | 25  | Pahadi Goregaon (Line 2A)        | 2                    |           |
| ☐   | 26  | Goregaon West (Line 2A)          | 0                    |           |
| ☐   | 27  | Oshiwara (Line 2A)               | 2                    |           |
| ☐   | 28  | Lower Oshiwara (Line 2A)         | 4                    |           |
| ☐   | 29  | Andheri West (Line 2A)           | 6                    |           |
| ☐   | 30  | Dahisar East (Line 7)            | 21                   |           |
| ☐   | 31  | Ovaripada (Line 7)               | 19                   |           |
| ☐   | 32  | Rashtriya Udyan (Line 7)         | 17                   |           |
| ☐   | 33  | Devipada (Line 7)                | 15                   |           |
| ☐   | 34  | Magathane (Line 7)               | 13                   |           |
| ☐   | 35  | Poisar (Line 7)                  | 10                   |           |
| ☐   | 36  | Akurli (Line 7)                  | 8                    |           |
| ☐   | 37  | Kurar (Line 7)                   | 6                    |           |
| ☐   | 38  | Dindoshi (Line 7)                | 4                    |           |
| ☐   | 39  | Aarey (Line 7)                   | 2                    |           |
| ☐   | 40  | Goregaon East (Line 7)           | 0                    |           |
| ☐   | 41  | Jogeshwari East (Line 7)         | 2                    |           |
| ☐   | 42  | Mogra (Line 7)                   | 4                    |           |
| ☐   | 43  | Gundavali (Line 7)               | 6                    |           |

## Other (2)

| ✓   | #   | Station                                    | Est. min to Goregaon | Change at |
| --- | --- | ------------------------------------------ | -------------------- | --------- |
| ☐   | 1   | Other / by road (cab, bus, car, bike)      | 30                   |           |
| ☐   | 2   | I live nearby (walking or short auto ride) | 8                    |           |
