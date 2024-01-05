import { LinkShape, NodeShape } from "../../types/GraphTypes";

const nodes: NodeShape[] = [
    {
        "id": "root",
        "name": "atoms",
        "outgoing": 9,
        "__indexColor": "#ec0001",
        "radius": 10.752365620249858,
        "index": 0,
        "x": -63.29793149603599,
        "y": 20.274269125268546,
        "vx": -2.8106285819399645e-9,
        "vy": 2.1605603948949568e-9
    },
    {
        "id": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "name": "neutron",
        "outgoing": 9,
        "__indexColor": "#d80002",
        "index": 1,
        "x": -18.605670958428604,
        "y": -166.1965449962251,
        "vx": -3.5261326837942734e-9,
        "vy": 1.70341083256562e-9,
        "radius": 10.752365620249858
    },
    {
        "id": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "name": "electron",
        "outgoing": 19,
        "__indexColor": "#b00004",
        "index": 2,
        "x": 61.995506350883076,
        "y": 111.91247034050262,
        "vx": -2.5089166672112986e-9,
        "vy": 1.6093507847957783e-9,
        "radius": 13.137364781543488
    },
    {
        "id": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "name": "nucleus",
        "outgoing": 9,
        "__indexColor": "#880006",
        "index": 3,
        "x": -216.97378440474012,
        "y": 53.20334739406608,
        "vx": -2.1488150350094455e-9,
        "vy": 3.502271296692312e-9,
        "radius": 10.752365620249858
    },
    {
        "id": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "name": "electron cloud",
        "outgoing": 8,
        "__indexColor": "#600008",
        "index": 4,
        "x": -80.13897978251138,
        "y": 111.02544311526354,
        "vx": -2.6206488326858116e-9,
        "vy": 1.893351827800345e-9,
        "radius": 10.389838369869373
    },
    {
        "id": "224ba4bd6cc4c5c9f62d04fbd5fa9c47e076749a18e13c3ca4df4e5dd8db1af7",
        "name": "atomic number",
        "outgoing": 0,
        "__indexColor": "#38000a",
        "index": 5,
        "x": -149.67983969298191,
        "y": 53.90134420915131,
        "vx": -2.1702545796161983e-9,
        "vy": 2.5449388348465977e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "name": "atomic mass",
        "outgoing": 6,
        "__indexColor": "#10000c",
        "radius": 9.525109034626682,
        "index": 6,
        "x": -182.14345732453324,
        "y": 97.10356319980572,
        "vx": -2.4454255980087928e-9,
        "vy": 2.582527964135828e-9
    },
    {
        "id": "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        "name": "isotopes",
        "outgoing": 0,
        "__indexColor": "#e8000e",
        "index": 7,
        "x": -167.2748020339029,
        "y": 74.55713215340138,
        "vx": -1.8436249190499912e-9,
        "vy": 2.7153318325468263e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "name": "ionization",
        "outgoing": 11,
        "__indexColor": "#c00010",
        "index": 8,
        "x": 203.82770961635737,
        "y": -109.11967870188529,
        "vx": -3.1122440473381754e-9,
        "vy": 1.0796862413975703e-9,
        "radius": 11.379702457554824
    },
    {
        "id": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "name": "quantum mechanics",
        "outgoing": 13,
        "__indexColor": "#980012",
        "index": 9,
        "x": -147.01537584808122,
        "y": -3.9543358986640307,
        "vx": -3.2808936307389474e-9,
        "vy": 1.7667404961943515e-9,
        "radius": 11.91010819592031
    },
    {
        "id": "c80815fca9f4d24485de8db3f414d0de5f948e5b68a4042cd0c1007a6bfcf122",
        "name": "neutrons",
        "outgoing": 0,
        "__indexColor": "#700014",
        "radius": 2.829569900065752,
        "index": 10,
        "x": -219.74015368086114,
        "y": 89.4078150287126,
        "vx": -2.67215538925826e-9,
        "vy": 3.4059119383220396e-9
    },
    {
        "id": "4b5f0437257bedde17b3bed3ff25f6c8351e5ebd9dc31c620e5a885939ce9d0c",
        "name": "electrons",
        "outgoing": 0,
        "__indexColor": "#5c0015",
        "radius": 2.829569900065752,
        "index": 11,
        "x": -194.59623290071957,
        "y": 131.03509429274004,
        "vx": -2.6799812837655706e-9,
        "vy": 2.7482569922383005e-9
    },
    {
        "id": "69365f6c6d4347574868c0aa8ca1c27db884e4eb490451395266470f8aec0e36",
        "name": "atomic weight",
        "outgoing": 0,
        "__indexColor": "#f8001a",
        "index": 12,
        "x": -202.93345501144606,
        "y": 145.10896903220632,
        "vx": -2.038748263441881e-9,
        "vy": 3.1463036180387053e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "name": "mass number",
        "outgoing": 4,
        "__indexColor": "#d0001c",
        "index": 13,
        "x": -231.85581062080206,
        "y": 135.28927786620386,
        "vx": -1.9631566325821007e-9,
        "vy": 3.2942256355554644e-9,
        "radius": 8.367366458956228
    },
    {
        "id": "cda0a8e1cec4b24f5b6e90bb3396e9fef2020e103ae362215a8b9c8e4c947316",
        "name": "atomic structure",
        "outgoing": 0,
        "__indexColor": "#a8001e",
        "index": 14,
        "x": -160.42695617981653,
        "y": 134.2070842873899,
        "vx": -2.5144236043538395e-9,
        "vy": 2.53075465677576e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "40a9219d8ba46c68e99b2132f9238ba55c196555ed4b236810e5730a801e2058",
        "name": "nuclear reactions",
        "outgoing": 0,
        "__indexColor": "#800020",
        "index": 15,
        "x": -233.37420986514235,
        "y": 100.42316620587538,
        "vx": -2.4114295366334285e-9,
        "vy": 3.3857746666658206e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "b277a627eddf55315b8d6192edd6a0b21a47fd4fdf165660fa764a0020ffffad",
        "name": "neutron count",
        "outgoing": 0,
        "__indexColor": "#440023",
        "index": 16,
        "x": -259.86867290823955,
        "y": 166.64314032785032,
        "vx": -1.6448324120503464e-9,
        "vy": 3.573317475572755e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        "name": "nuclear physics",
        "outgoing": 0,
        "__indexColor": "#cc0029",
        "radius": 2.829569900065752,
        "index": 17,
        "x": -272.60874858084605,
        "y": 142.77325473096266,
        "vx": -2.2074578481770634e-9,
        "vy": 3.8141494449807945e-9
    },
    {
        "id": "5c9ea6d56d2347c0429b710c0c32e29964eed05ea7ee8446accfa6d6f8112ab4",
        "name": "nucleons",
        "outgoing": 0,
        "__indexColor": "#90002c",
        "index": 18,
        "x": -246.79613645240642,
        "y": 173.2779981149938,
        "vx": -1.7498259348569455e-9,
        "vy": 3.6701396131291627e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "14b1e09aee9f16ddee98a76ab21c6352b0290de36a0b8cae8e926a923b8328a7",
        "name": "proton count",
        "outgoing": 0,
        "__indexColor": "#68002e",
        "radius": 2.829569900065752,
        "index": 19,
        "x": -268.3063113448258,
        "y": 156.16697722129692,
        "vx": -2.075594670931506e-9,
        "vy": 3.8436210694467634e-9
    },
    {
        "id": "16bbd72710c939102e142f9ef6ca9cf6e2e0e7f6c9e2bc61a6bef42d3e81f141",
        "name": "photoionization",
        "outgoing": 0,
        "__indexColor": "#400030",
        "index": 20,
        "x": 207.045477514208,
        "y": -147.2556248623002,
        "vx": -2.764969552078682e-9,
        "vy": 7.453507572325494e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "9cd794e40f3a14ace1fefb0a25818dc5d4c86fa7e3c8f761aaebd81c2549a812",
        "name": "tunnel ionization",
        "outgoing": 0,
        "__indexColor": "#180032",
        "index": 21,
        "x": 229.14595284648578,
        "y": -140.78895551832173,
        "vx": -2.40316983328694e-9,
        "vy": 6.719763337670582e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "8a842ed8d164d48eff498ac8f8ea996f55c25b2d7d384a1edf80df92e16c53bd",
        "name": "impact ionization",
        "outgoing": 0,
        "__indexColor": "#f00034",
        "index": 22,
        "x": 241.36264847130877,
        "y": -113.30384869617971,
        "vx": -2.282425824800144e-9,
        "vy": 1.2995030259616622e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "1f7c037c1469dbf572f81f2ed47d099d0b5717f50e512525fdff1e859a81d531",
        "name": "field ionization",
        "outgoing": 0,
        "__indexColor": "#c80036",
        "index": 23,
        "x": 235.35107994551655,
        "y": -131.803738557821,
        "vx": -2.81822848694937e-9,
        "vy": 9.15341298113352e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "53a17d6356ee60b7f06a4329f7579daa85fb4c78c9d7123d3500d05393615da4",
        "name": "thermal ionization",
        "outgoing": 0,
        "__indexColor": "#a00038",
        "index": 24,
        "x": 243.78550902277084,
        "y": -101.62327464982799,
        "vx": -2.838541847186982e-9,
        "vy": 1.2867724467801058e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "a528180f482abc53bab84c1975177182af1c07b177a1f9050d9e01da9d5d9313",
        "name": "multiphoton ionization",
        "outgoing": 0,
        "__indexColor": "#78003a",
        "index": 25,
        "x": 219.1462154270973,
        "y": -146.2381733698401,
        "vx": -2.823176494480929e-9,
        "vy": 1.2613494334001914e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "26e0ffd2c6f9fd1830193fe7cdb92ab9ad4b8ba587c058bd48e567310050ae9b",
        "name": "above threshold ionization",
        "outgoing": 0,
        "__indexColor": "#50003c",
        "index": 26,
        "x": 237.64594942565836,
        "y": -91.29460243715397,
        "vx": -2.9150985985873087e-9,
        "vy": 1.1701389172009836e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "52c064eb2286b23074d97bf723fcc23c0e98dfd70737618ebc7fad5e0d725c98",
        "name": "barrier suppression ionization",
        "outgoing": 0,
        "__indexColor": "#28003e",
        "index": 27,
        "x": 193.45227508872026,
        "y": -143.88898827282364,
        "vx": -2.83743484268818e-9,
        "vy": 9.748125764684043e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "032548c418528b7fa2ca890f996d750f5a5216f56e0ec9ad85f71dcf216d2bd5",
        "name": "ionization potential",
        "outgoing": 0,
        "__indexColor": "#000040",
        "index": 28,
        "x": 227.03272749122468,
        "y": -81.35354804825094,
        "vx": -3.086593837196315e-9,
        "vy": 1.0922590453669906e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "name": "ionization chamber",
        "outgoing": 9,
        "__indexColor": "#d80042",
        "index": 29,
        "x": 375.1309134596986,
        "y": -185.9417484954717,
        "vx": -3.083575632300152e-9,
        "vy": 4.87338661018166e-10,
        "radius": 10.752365620249858
    },
    {
        "id": "f5a8fe2cab42237f99069332bef629d3a487e03381cfceceee2ec1a13356d81b",
        "name": "ionization cooling",
        "outgoing": 0,
        "__indexColor": "#b00044",
        "index": 30,
        "x": 244.00859041932733,
        "y": -124.27273212308341,
        "vx": -3.431875556959417e-9,
        "vy": 1.1972644416451894e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        "name": "electron configuration",
        "outgoing": 0,
        "__indexColor": "#740047",
        "radius": 2.829569900065752,
        "index": 31,
        "x": -6.243572718928952,
        "y": 115.35307717881966,
        "vx": -2.7546294385608985e-9,
        "vy": 1.612047569179936e-9
    },
    {
        "id": "3718c7659b82ceed2de731a40bb099851168935ae0500f8aadd8f4b537355f16",
        "name": "probability density",
        "outgoing": 0,
        "__indexColor": "#4c0049",
        "index": 32,
        "x": -81.89298195899185,
        "y": 151.34326546093803,
        "vx": -1.834390611254711e-9,
        "vy": 1.7749805294157426e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "1a468cfc79f9baab840abb0c6c17a2c3447d7d1ff281c576f773593c56cbd775",
        "name": "heisenberg uncertainty principle",
        "outgoing": 0,
        "__indexColor": "#24004b",
        "index": 33,
        "x": -110.40894700345221,
        "y": 53.25597838320142,
        "vx": -2.9296895682135417e-9,
        "vy": 2.0204244301833694e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "67f99acad2a0aad4d7ea81a7e75a19682bebfc0c6af6a8becb2baa4418af9375",
        "name": "wave-particle duality",
        "outgoing": 0,
        "__indexColor": "#fc004d",
        "index": 34,
        "x": -93.62021413712408,
        "y": 147.71385063401624,
        "vx": -1.7959673068293356e-9,
        "vy": 2.184229683415725e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "4533caf52c04912791442101ce903ebb9b70cddb96803a67a52bffa2d064f288",
        "name": "orbital shapes",
        "outgoing": 0,
        "__indexColor": "#d4004f",
        "index": 35,
        "x": -59.228405977307304,
        "y": 142.40305338142238,
        "vx": -2.3045024355340632e-9,
        "vy": 1.8058883546315314e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        "name": "energy levels",
        "outgoing": 0,
        "__indexColor": "#ac0051",
        "index": 36,
        "x": -69.95603328396645,
        "y": 149.5410944822799,
        "vx": -1.7916058572532921e-9,
        "vy": 2.03066526927327e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "75b7d34487eb9b33d4a0505145b81b8787f11218e2f26cd4610a2b0eab54f1c1",
        "name": "spin quantum number",
        "outgoing": 0,
        "__indexColor": "#840053",
        "index": 37,
        "x": -103.91975537165747,
        "y": 139.0436176286134,
        "vx": -1.9880314598685524e-9,
        "vy": 2.651714532956874e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "df165792a7b7bfc7d6d38419ef5401c00167c39147fe9c3c04618e6e019ae03f",
        "name": "pauli exclusion principle",
        "outgoing": 0,
        "__indexColor": "#5c0055",
        "index": 38,
        "x": -49.79332586103318,
        "y": 128.26379471969148,
        "vx": -2.448706875087649e-9,
        "vy": 1.6562415848969345e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "f81f0ac45e7ebb44e37c64a522c7e4a229a1bc6818fd768836eb447bae2f7076",
        "name": "gas ionization",
        "outgoing": 0,
        "__indexColor": "#340057",
        "index": 39,
        "x": 377.74524014329586,
        "y": -223.55809160427492,
        "vx": -3.0641952043672323e-9,
        "vy": 3.855405266906115e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "340b540b08537bb05afc19c50be432cebac2abbd5ff607a0990a3ec3ed66e2b5",
        "name": "electric field",
        "outgoing": 0,
        "__indexColor": "#0c0059",
        "index": 40,
        "x": 391.76360149908396,
        "y": -222.10553945282103,
        "vx": -3.0457956403080937e-9,
        "vy": 2.995835344843747e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "1e9e78519432cfe3897f80be22afd8b2411c9826544065b27aab3d378254ce12",
        "name": "ion collection",
        "outgoing": 0,
        "__indexColor": "#e4005b",
        "index": 41,
        "x": 404.7220600829772,
        "y": -206.8912883331005,
        "vx": -2.8820765804290095e-9,
        "vy": 1.9282534291350462e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "61cb20255962a4d215e5ceac201202799078f88bb781d182a7d233eff0eecc43",
        "name": "current measurement",
        "outgoing": 0,
        "__indexColor": "#bc005d",
        "index": 42,
        "x": 413.45443485289917,
        "y": -182.13837639437799,
        "vx": -2.472132550736357e-9,
        "vy": 2.5122689378509744e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "cc931bda285c40b66172bc4267e99bd8b7ba5c6e4ca2799ce9a91e83e7424ac6",
        "name": "radiation detection",
        "outgoing": 0,
        "__indexColor": "#94005f",
        "index": 43,
        "x": 417.7456375563201,
        "y": -191.9071351174187,
        "vx": -2.963640778821709e-9,
        "vy": 6.446118324412854e-11,
        "radius": 2.829569900065752
    },
    {
        "id": "17f1e204f70e5d83b7fe1054ec6f9398f7f638d722022e4df8785aa823beb7cf",
        "name": "dosimetry",
        "outgoing": 0,
        "__indexColor": "#6c0061",
        "index": 44,
        "x": 412.97087419961167,
        "y": -170.65517256325012,
        "vx": -2.939083478440739e-9,
        "vy": 2.3918874921663136e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "0d6fd775d2e214cc9ba3c68e6083d9d15b7819d1fed84e935f7f2b826d0b3c66",
        "name": "chamber design",
        "outgoing": 0,
        "__indexColor": "#440063",
        "radius": 2.829569900065752,
        "index": 45,
        "x": 415.5096590903442,
        "y": -203.80246063071493,
        "vx": -3.005065484348069e-9,
        "vy": 1.7154443055039657e-10
    },
    {
        "id": "c9e425dbb6b9558c6be146fc82f54adf6c7dac60e22c9b8e0d919f6529da42f4",
        "name": "ion drift",
        "outgoing": 0,
        "__indexColor": "#1c0065",
        "index": 46,
        "x": 404.5379640055886,
        "y": -218.2197358010733,
        "vx": -3.2588081876564867e-9,
        "vy": 2.0333246317585688e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "35f791d2011bfb0584ccc9000945e2c9735ac5ab793b5ac1971e3eb80748af9e",
        "name": "charge amplification",
        "outgoing": 0,
        "__indexColor": "#f40067",
        "index": 47,
        "x": 402.83486066297394,
        "y": -161.00086118774655,
        "vx": -2.9450923331692578e-9,
        "vy": 3.0178543159694017e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "5cc8af9f8cc8a37bc518e5b33703ff1d6a7bb59d4305b3d3fb05a0a88ac0f051",
        "name": "electron mass",
        "outgoing": 0,
        "__indexColor": "#cc0069",
        "index": 48,
        "x": 35.20792022500721,
        "y": 133.35742886210406,
        "vx": -2.3127643469639352e-9,
        "vy": 1.7592270787895258e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "8f8729897c178070740f7a637b28cbb1dae08c3a141bcaa3469e8123f6b29ef0",
        "name": "electron spin",
        "outgoing": 0,
        "__indexColor": "#a4006b",
        "index": 49,
        "x": 58.33194254636832,
        "y": 76.93013555442943,
        "vx": -2.5061609596651934e-9,
        "vy": 1.7287177446746955e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "835295806344b85eb3fd40d78b2b97904b071867bb90504d1ae40867a9d387fb",
        "name": "electron behavior",
        "outgoing": 0,
        "__indexColor": "#68006e",
        "index": 50,
        "x": 74.5531129727519,
        "y": 76.5588675261975,
        "vx": -2.491000091052949e-9,
        "vy": 1.663594451777541e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "bf29495f2b62a4a56de8ca5f0cc8916c776d1cd10446978913496417a85a1cb2",
        "name": "electron energy levels",
        "outgoing": 0,
        "__indexColor": "#400070",
        "index": 51,
        "x": 72.67962070619525,
        "y": 145.94867601534608,
        "vx": -1.994342881997806e-9,
        "vy": 1.6111910208184149e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "155a76e5fdb2d4fcb13639a4d183472f704297978b4589616ccd5dc1578261c7",
        "name": "electron wave-particle duality",
        "outgoing": 0,
        "__indexColor": "#180072",
        "index": 52,
        "x": 44.08367054821355,
        "y": 145.20763296741688,
        "vx": -2.2023290983760243e-9,
        "vy": 1.9168418061796483e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "815c18b5f66523b62b01131263ce5e24c75185f6e9859fd0def1b317191f3c9e",
        "name": "electron magnetic moment",
        "outgoing": 0,
        "__indexColor": "#f00074",
        "index": 53,
        "x": 97.54138979391105,
        "y": 120.69067042195651,
        "vx": -2.4781808704621803e-9,
        "vy": 1.3666300653015748e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "09490950f4a4b7e26c6320a526a2d89e9b3581b43a4d6d69f48a3805ae10f3ee",
        "name": "electron cloud model",
        "outgoing": 0,
        "__indexColor": "#c80076",
        "index": 54,
        "x": 87.43413595106331,
        "y": 137.48096864780072,
        "vx": -2.0913042542258243e-9,
        "vy": 1.3213872549081612e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "86ad0181f197069c29599e5dacdc85f67cd806cadb789322f2244e16a943daaa",
        "name": "electron scattering",
        "outgoing": 0,
        "__indexColor": "#a00078",
        "radius": 2.829569900065752,
        "index": 55,
        "x": 53.96186948800951,
        "y": 151.2518878147951,
        "vx": -1.7999328571996958e-9,
        "vy": 1.3786217260265966e-9
    },
    {
        "id": "27d9d91ddcb6a0db2d810bb64ec854b65dbb82c5d5108b305312470ac306b524",
        "name": "electron diffraction",
        "outgoing": 0,
        "__indexColor": "#78007a",
        "index": 56,
        "x": 92.47192438132281,
        "y": 90.11054471683325,
        "vx": -2.3355299114370877e-9,
        "vy": 1.3378730982606174e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "05709737f4e542813dfacbc76a0d2fcac3058097f1ba07d34c9cc1a130dfb9ef",
        "name": "electron capture",
        "outgoing": 0,
        "__indexColor": "#50007c",
        "index": 57,
        "x": 64.03714262196723,
        "y": 155.90788908303654,
        "vx": -2.03685013486093e-9,
        "vy": 1.790566868985045e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "319ea8bc36e7e13e7076aff7826ddbdbe6c720f36f11f40f2117799b3416b2ba",
        "name": "electron emission",
        "outgoing": 0,
        "__indexColor": "#28007e",
        "index": 58,
        "x": 87.2558815232262,
        "y": 80.14462691028639,
        "vx": -2.4840797232945177e-9,
        "vy": 1.4981164697536493e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "eabc05751be3d4f7e8adfa616c940f9d3665ea16ced931798b0af37516ad3523",
        "name": "electron velocity",
        "outgoing": 0,
        "__indexColor": "#000080",
        "index": 59,
        "x": 98.20534061555028,
        "y": 104.38065104528432,
        "vx": -2.5864014436111995e-9,
        "vy": 1.1463456822332297e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "b1a5401e1a75f1a96c3e998b6b1d12c20e8347d2a10dd1580c10e9be4ba6efb9",
        "name": "electron acceleration",
        "outgoing": 0,
        "__indexColor": "#d80082",
        "index": 60,
        "x": 77.27533908420463,
        "y": 156.54240129037714,
        "vx": -2.1178363586596114e-9,
        "vy": 1.6390728637241379e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "22faa8c67733db65eec4a3c23a9d0624242120b4cd93c3b780b2367d7b469b99",
        "name": "electron interactions",
        "outgoing": 0,
        "__indexColor": "#b00084",
        "radius": 2.829569900065752,
        "index": 61,
        "x": 103.38271967799912,
        "y": 93.96571538231093,
        "vx": -2.3361209951156568e-9,
        "vy": 1.5871129711567092e-9
    },
    {
        "id": "c512e69f09ba692cd80f04d0af24ff1d9692ec036410ab8c51afeba349cd0961",
        "name": "electron quantum mechanics",
        "outgoing": 0,
        "__indexColor": "#880086",
        "radius": 2.829569900065752,
        "index": 62,
        "x": 101.19502072852868,
        "y": 133.8128853056123,
        "vx": -1.9982227023988116e-9,
        "vy": 1.56961344232244e-9
    },
    {
        "id": "0875c1b85437dc9b1db574ad67a7cc4f77c32f65f6d18e9df92806cbcbe43b67",
        "name": "electron field theory",
        "outgoing": 0,
        "__indexColor": "#600088",
        "radius": 2.829569900065752,
        "index": 63,
        "x": 87.83863235234435,
        "y": 150.60471488230368,
        "vx": -2.2591388427483853e-9,
        "vy": 1.394699125147318e-9
    },
    {
        "id": "2d35913bf7f69f7c5833118271ed8c5efe2ef687b73631ce0ec8d3147efe3683",
        "name": "electron properties",
        "outgoing": 0,
        "__indexColor": "#38008a",
        "index": 64,
        "x": 108.45419383698946,
        "y": 124.0726861358761,
        "vx": -2.3596179894539075e-9,
        "vy": 1.2666193288586136e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "87f013fd415f9bf780991103da3f80f6256839f74372c32c31e420a23c14b017",
        "name": "electron pair production",
        "outgoing": 0,
        "__indexColor": "#10008c",
        "index": 65,
        "x": 98.39979982716677,
        "y": 144.58568481371165,
        "vx": -2.417008825083062e-9,
        "vy": 1.5327699822618245e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "6b123c1ad3ebc20371f328f870e2e07eb6695a0ea1d05475bba1aa99c7d26826",
        "name": "electron antiparticle",
        "outgoing": 0,
        "__indexColor": "#e8008e",
        "index": 66,
        "x": 108.20418830384507,
        "y": 110.61081537268258,
        "vx": -2.5923297550570247e-9,
        "vy": 1.2684439831001922e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "27350bee82b675937248d1997ff6117e08006ac0a255911a446d127d6703d36f",
        "name": "neutron properties",
        "outgoing": 0,
        "__indexColor": "#c00090",
        "index": 67,
        "x": -38.81629743556506,
        "y": -199.85987231768266,
        "vx": -3.5411813975098046e-9,
        "vy": 1.2337337711539365e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "9d09ae4f202af39c2a8b38fe148b190e05a50754dfe2065a1de99aacc5ef9a47",
        "name": "neutron decay",
        "outgoing": 0,
        "__indexColor": "#980092",
        "index": 68,
        "x": -29.860983551778208,
        "y": -207.54856493005684,
        "vx": -3.226979439359609e-9,
        "vy": 1.3578153361531024e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "a06749add4433870110369430fd2d2b03a148397f2dfbc48fb0dd7991c0a26c2",
        "name": "neutron stars",
        "outgoing": 0,
        "__indexColor": "#700094",
        "index": 69,
        "x": 13.714030137483924,
        "y": -187.7174304697994,
        "vx": -3.0980699203527035e-9,
        "vy": 1.868303594710894e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "f038112d91e2783a036ec44409e4d13fd6f046ce9761cc40b09ec9ba47c5c49f",
        "name": "neutron scattering",
        "outgoing": 0,
        "__indexColor": "#480096",
        "index": 70,
        "x": -2.56941311586778,
        "y": -200.22525280930915,
        "vx": -3.361793684817567e-9,
        "vy": 1.2451226728761296e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "a6c605d42db7bd4748543a359f947b361b96b62833b9efe0b4b37668bb00bf8b",
        "name": "neutron capture",
        "outgoing": 0,
        "__indexColor": "#200098",
        "index": 71,
        "x": -19.008315588292028,
        "y": -205.12926660935398,
        "vx": -3.3411592434943252e-9,
        "vy": 1.7072000678519412e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "3c1fd26554d38c76bdc83ae838d305dbc9594e180b53a46ecd9c9302345f21e5",
        "name": "neutron generation",
        "outgoing": 0,
        "__indexColor": "#f8009a",
        "index": 72,
        "x": -47.70716019373512,
        "y": -189.9587213057971,
        "vx": -3.4599901528583795e-9,
        "vy": 1.572671562714785e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "822d6166ed23fb28b3fd25ccbd9f0c65458ed6ab08d4a01303faa2f3b3fdbc00",
        "name": "neutron radiation",
        "outgoing": 0,
        "__indexColor": "#d0009c",
        "index": 73,
        "x": -8.436887140360996,
        "y": -210.36509913474106,
        "vx": -3.3824845354435625e-9,
        "vy": 1.4738769742471949e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "3a87646920cdf17d264b4b880f9f4748d5f8877c7974b1426232e48f48c748c4",
        "name": "neutron diffraction",
        "outgoing": 0,
        "__indexColor": "#a8009e",
        "index": 74,
        "x": 17.504263589060294,
        "y": -174.0626186554696,
        "vx": -3.5539756366016147e-9,
        "vy": 2.2152237852790063e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "c1f2ef97b3f6d4ee26ef7bfc35fb3ece4b56557c398e5711646326df76a57518",
        "name": "neutron activation analysis",
        "outgoing": 0,
        "__indexColor": "#8000a0",
        "index": 75,
        "x": 8.664840382282325,
        "y": -199.47992746278635,
        "vx": -3.331215191155951e-9,
        "vy": 1.960587142647519e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        "name": "nuclear forces",
        "outgoing": 0,
        "__indexColor": "#4400a3",
        "index": 76,
        "x": -251.45519609908922,
        "y": 73.22388186069703,
        "vx": -2.1975291893724692e-9,
        "vy": 3.78145165057418e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "82a34f1e2063f5da6210c80d6c71c4cbda8d2ce72632e1e56cca8da8f9118066",
        "name": "nuclear energy",
        "outgoing": 0,
        "__indexColor": "#1c00a5",
        "radius": 2.829569900065752,
        "index": 77,
        "x": -253.8416935378201,
        "y": 45.78515474645555,
        "vx": -2.1438444226608313e-9,
        "vy": 3.593271775481696e-9
    },
    {
        "id": "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        "name": "radioactivity",
        "outgoing": 0,
        "__indexColor": "#e000a8",
        "index": 78,
        "x": -257.62999865570646,
        "y": 63.13370887381988,
        "vx": -2.270954081110806e-9,
        "vy": 3.663808288238222e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "6b4f25aad57c8bef5b5368e922a43f8895b6a201212cb4eb5b2be418b9c8022a",
        "name": "nuclear fission",
        "outgoing": 0,
        "__indexColor": "#b800aa",
        "index": 79,
        "x": -262.74142694131297,
        "y": 52.34132743345457,
        "vx": -2.1536819267668596e-9,
        "vy": 3.7615892623221115e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "545e970b972ecaf8c85af30466060895d0faf65a1a2d4a075e596036d29afa81",
        "name": "nuclear fusion",
        "outgoing": 0,
        "__indexColor": "#9000ac",
        "radius": 2.829569900065752,
        "index": 80,
        "x": -260.62308392073277,
        "y": 35.432453543912615,
        "vx": -2.589742051227019e-9,
        "vy": 4.175361397324051e-9
    },
    {
        "id": "ab0f4d116ea2909deaa370848f51aa4407d448679dbaea7bff93ad6b50a8187d",
        "name": "nuclear decay",
        "outgoing": 0,
        "__indexColor": "#2c00b1",
        "index": 81,
        "x": -249.45250554427474,
        "y": 31.568062331179142,
        "vx": -2.767144465855644e-9,
        "vy": 3.5244317625946236e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "02c545db43902bab8cbc906ecc9f605bc6db98cea2b3ab9044c0bbddec982412",
        "name": "half-life",
        "outgoing": 0,
        "__indexColor": "#0400b3",
        "index": 82,
        "x": -235.09328221362986,
        "y": 18.143394099475536,
        "vx": -2.64668562449577e-9,
        "vy": 3.64408798405462e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "7d81e495cb5e05d0f6d772d5f920d893e5fb27a05f48694b29f47421137fc547",
        "name": "binding energy",
        "outgoing": 0,
        "__indexColor": "#dc00b5",
        "index": 83,
        "x": -247.34375347390161,
        "y": 20.95483927359992,
        "vx": -2.473893501637459e-9,
        "vy": 3.756823055589132e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "86e2c74db36890b4b742ae47d1de40ddc7835937e59f32725a982d4a94c25f3d",
        "name": "quantum tunneling",
        "outgoing": 0,
        "__indexColor": "#b400b7",
        "index": 84,
        "x": -192.46567221744803,
        "y": 15.53807970973075,
        "vx": -3.062961828001964e-9,
        "vy": 3.151997930818929e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "55fb2e0ecf6fab98af7297d75114980586e395397d0ad4844ae40bbc3749517e",
        "name": "quantum entanglement",
        "outgoing": 0,
        "__indexColor": "#8c00b9",
        "index": 85,
        "x": -183.02243332064972,
        "y": -26.5191158465907,
        "vx": -3.6443237331078776e-9,
        "vy": 2.5238563050709125e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "449537c4e19e4ce43338c4ef8d58cd55bae60df7d3d3b60126e63b169020e962",
        "name": "quantum superposition",
        "outgoing": 0,
        "__indexColor": "#6400bb",
        "index": 86,
        "x": -118.44195970061615,
        "y": -32.23192988676147,
        "vx": -3.7100184996494954e-9,
        "vy": 1.5251996209597674e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "1c6ba1f2cf749915857c746bb34ff615ce8f180881d547478edff7094658594e",
        "name": "schrödinger's equation",
        "outgoing": 0,
        "__indexColor": "#2800be",
        "index": 87,
        "x": -123.549344360857,
        "y": 17.51254854069455,
        "vx": -1.9883500904090634e-9,
        "vy": 8.982652261159183e-11,
        "radius": 2.829569900065752
    },
    {
        "id": "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        "name": "quantum field theory",
        "outgoing": 0,
        "__indexColor": "#0000c0",
        "index": 88,
        "x": -173.16301974637824,
        "y": -31.447491847574533,
        "vx": -3.831546759572933e-9,
        "vy": 2.2003025801250576e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "f3440de58e7c4ed32b161b22c4d394816d4618cb5ed57bf33c19df236186c83d",
        "name": "quantum harmonic oscillator",
        "outgoing": 0,
        "__indexColor": "#c400c3",
        "index": 89,
        "x": -128.82372637745974,
        "y": -37.21218489723175,
        "vx": -3.4623122515430278e-9,
        "vy": 7.279890226787168e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "d9e99bbf046803fd25667dd417edfab702ae5018b6c24871aa07a2694c9ea01b",
        "name": "quantum number",
        "outgoing": 0,
        "__indexColor": "#9c00c5",
        "index": 90,
        "x": -111.63400123997141,
        "y": -5.6936406985817465,
        "vx": -3.554806050811307e-9,
        "vy": 1.0889418072930225e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "c948505d6d13fddee3131dad7e6c1b296f8a49767b22476877ce2dd3c1700e5b",
        "name": "quantum state",
        "outgoing": 0,
        "__indexColor": "#7400c7",
        "index": 91,
        "x": -171.25215529545005,
        "y": -42.32474705409297,
        "vx": -3.983378298807956e-9,
        "vy": 2.4783244491074336e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "7502a127930c5c4f88a95ef92ad8ad3b647daad9e5faa0644622bc1074e3d4a7",
        "name": "quantum decoherence",
        "outgoing": 0,
        "__indexColor": "#4c00c9",
        "index": 92,
        "x": -183.0034312588732,
        "y": -13.172229462975203,
        "vx": -3.793099065176749e-9,
        "vy": 2.5539426960895777e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "4340d8871d915b17ee4760a3404b6f00f1d4186c4df07209fbaf695742a77443",
        "name": "quantum interference",
        "outgoing": 0,
        "__indexColor": "#2400cb",
        "radius": 2.829569900065752,
        "index": 93,
        "x": -158.4310902756056,
        "y": -38.1919889570699,
        "vx": -4.131800449679445e-9,
        "vy": 2.1971953342947593e-9
    },
    {
        "id": "efc4f41baa72497cefb55d86f04f8adf3f9283e016cacef87e4fc4a8602b9053",
        "name": "quantum teleportation",
        "outgoing": 0,
        "__indexColor": "#fc00cd",
        "index": 94,
        "x": -134.87838765949465,
        "y": -45.966972089835615,
        "vx": -4.085766038866551e-9,
        "vy": 7.783950761697739e-10,
        "radius": 2.829569900065752
    },
    {
        "id": "a74cc55e5569a51702679902810851a17055423397f18d4bae41551748da3c8e",
        "name": "quantum gravity",
        "outgoing": 0,
        "__indexColor": "#d400cf",
        "index": 95,
        "x": -113.40422588583354,
        "y": -20.284381252311256,
        "vx": -3.544229146801658e-9,
        "vy": 1.3490764432515419e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "44ab5bedc2fe10d0f9f5c11d98677da4c53488f06405be2d39d564d4846de803",
        "name": "quantum chromodynamics",
        "outgoing": 0,
        "__indexColor": "#ac00d1",
        "index": 96,
        "x": -157.53453876202224,
        "y": -49.27635862990294,
        "vx": -3.891196721536746e-9,
        "vy": 2.094808541767374e-9,
        "radius": 2.829569900065752
    },
    {
        "id": "73cdde40439c3bbf9bd4efcb643a282276bbf894308b0b6e8101d1c70a4ce9f1",
        "name": "quantum electrodynamics",
        "outgoing": 0,
        "__indexColor": "#8400d3",
        "index": 97,
        "x": -145.72811782219614,
        "y": -45.04416146313598,
        "vx": -4.104281052962832e-9,
        "vy": 2.376439384423429e-9,
        "radius": 2.829569900065752
    }
]

const links: LinkShape[] = [
    {
        "source": "root",
        "target": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34"
    },
    {
        "source": "root",
        "target": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5"
    },
    {
        "source": "root",
        "target": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a"
    },
    {
        "source": "root",
        "target": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19"
    },
    {
        "source": "root",
        "target": "224ba4bd6cc4c5c9f62d04fbd5fa9c47e076749a18e13c3ca4df4e5dd8db1af7"
    },
    {
        "source": "root",
        "target": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf"
    },
    {
        "source": "root",
        "target": "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07"
    },
    {
        "source": "root",
        "target": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956"
    },
    {
        "source": "root",
        "target": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3"
    },
    {
        "source": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "target": "c80815fca9f4d24485de8db3f414d0de5f948e5b68a4042cd0c1007a6bfcf122"
    },
    {
        "source": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "target": "4b5f0437257bedde17b3bed3ff25f6c8351e5ebd9dc31c620e5a885939ce9d0c"
    },
    {
        "source": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "target": "224ba4bd6cc4c5c9f62d04fbd5fa9c47e076749a18e13c3ca4df4e5dd8db1af7"
    },
    {
        "source": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "target": "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07"
    },
    {
        "source": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "target": "69365f6c6d4347574868c0aa8ca1c27db884e4eb490451395266470f8aec0e36"
    },
    {
        "source": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "target": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488"
    },
    {
        "source": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "target": "cda0a8e1cec4b24f5b6e90bb3396e9fef2020e103ae362215a8b9c8e4c947316"
    },
    {
        "source": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "target": "40a9219d8ba46c68e99b2132f9238ba55c196555ed4b236810e5730a801e2058"
    },
    {
        "source": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        "target": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3"
    },
    {
        "source": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "target": "b277a627eddf55315b8d6192edd6a0b21a47fd4fdf165660fa764a0020ffffad"
    },
    {
        "source": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "target": "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf"
    },
    {
        "source": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "target": "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07"
    },
    {
        "source": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "target": "40a9219d8ba46c68e99b2132f9238ba55c196555ed4b236810e5730a801e2058"
    },
    {
        "source": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "target": "cda0a8e1cec4b24f5b6e90bb3396e9fef2020e103ae362215a8b9c8e4c947316"
    },
    {
        "source": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "target": "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494"
    },
    {
        "source": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "target": "69365f6c6d4347574868c0aa8ca1c27db884e4eb490451395266470f8aec0e36"
    },
    {
        "source": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "target": "5c9ea6d56d2347c0429b710c0c32e29964eed05ea7ee8446accfa6d6f8112ab4"
    },
    {
        "source": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488",
        "target": "14b1e09aee9f16ddee98a76ab21c6352b0290de36a0b8cae8e926a923b8328a7"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "16bbd72710c939102e142f9ef6ca9cf6e2e0e7f6c9e2bc61a6bef42d3e81f141"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "9cd794e40f3a14ace1fefb0a25818dc5d4c86fa7e3c8f761aaebd81c2549a812"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "8a842ed8d164d48eff498ac8f8ea996f55c25b2d7d384a1edf80df92e16c53bd"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "1f7c037c1469dbf572f81f2ed47d099d0b5717f50e512525fdff1e859a81d531"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "53a17d6356ee60b7f06a4329f7579daa85fb4c78c9d7123d3500d05393615da4"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "a528180f482abc53bab84c1975177182af1c07b177a1f9050d9e01da9d5d9313"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "26e0ffd2c6f9fd1830193fe7cdb92ab9ad4b8ba587c058bd48e567310050ae9b"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "52c064eb2286b23074d97bf723fcc23c0e98dfd70737618ebc7fad5e0d725c98"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "032548c418528b7fa2ca890f996d750f5a5216f56e0ec9ad85f71dcf216d2bd5"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75"
    },
    {
        "source": "0ebfaa153d937a49d0f1f18e776c9c1864b9d4367015de4201fa5feec0ed1956",
        "target": "f5a8fe2cab42237f99069332bef629d3a487e03381cfceceee2ec1a13356d81b"
    },
    {
        "source": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "target": "cda0a8e1cec4b24f5b6e90bb3396e9fef2020e103ae362215a8b9c8e4c947316"
    },
    {
        "source": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "target": "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4"
    },
    {
        "source": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "target": "3718c7659b82ceed2de731a40bb099851168935ae0500f8aadd8f4b537355f16"
    },
    {
        "source": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "target": "1a468cfc79f9baab840abb0c6c17a2c3447d7d1ff281c576f773593c56cbd775"
    },
    {
        "source": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "target": "67f99acad2a0aad4d7ea81a7e75a19682bebfc0c6af6a8becb2baa4418af9375"
    },
    {
        "source": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "target": "4533caf52c04912791442101ce903ebb9b70cddb96803a67a52bffa2d064f288"
    },
    {
        "source": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "target": "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7"
    },
    {
        "source": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "target": "75b7d34487eb9b33d4a0505145b81b8787f11218e2f26cd4610a2b0eab54f1c1"
    },
    {
        "source": "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        "target": "df165792a7b7bfc7d6d38419ef5401c00167c39147fe9c3c04618e6e019ae03f"
    },
    {
        "source": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "target": "f81f0ac45e7ebb44e37c64a522c7e4a229a1bc6818fd768836eb447bae2f7076"
    },
    {
        "source": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "target": "340b540b08537bb05afc19c50be432cebac2abbd5ff607a0990a3ec3ed66e2b5"
    },
    {
        "source": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "target": "1e9e78519432cfe3897f80be22afd8b2411c9826544065b27aab3d378254ce12"
    },
    {
        "source": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "target": "61cb20255962a4d215e5ceac201202799078f88bb781d182a7d233eff0eecc43"
    },
    {
        "source": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "target": "cc931bda285c40b66172bc4267e99bd8b7ba5c6e4ca2799ce9a91e83e7424ac6"
    },
    {
        "source": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "target": "17f1e204f70e5d83b7fe1054ec6f9398f7f638d722022e4df8785aa823beb7cf"
    },
    {
        "source": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "target": "0d6fd775d2e214cc9ba3c68e6083d9d15b7819d1fed84e935f7f2b826d0b3c66"
    },
    {
        "source": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "target": "c9e425dbb6b9558c6be146fc82f54adf6c7dac60e22c9b8e0d919f6529da42f4"
    },
    {
        "source": "d3badf8a260049f7cabf619a72008b8504171a6b2f7a28039fd99b29caad3b75",
        "target": "35f791d2011bfb0584ccc9000945e2c9735ac5ab793b5ac1971e3eb80748af9e"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "5cc8af9f8cc8a37bc518e5b33703ff1d6a7bb59d4305b3d3fb05a0a88ac0f051"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "8f8729897c178070740f7a637b28cbb1dae08c3a141bcaa3469e8123f6b29ef0"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "835295806344b85eb3fd40d78b2b97904b071867bb90504d1ae40867a9d387fb"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "bf29495f2b62a4a56de8ca5f0cc8916c776d1cd10446978913496417a85a1cb2"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "155a76e5fdb2d4fcb13639a4d183472f704297978b4589616ccd5dc1578261c7"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "815c18b5f66523b62b01131263ce5e24c75185f6e9859fd0def1b317191f3c9e"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "09490950f4a4b7e26c6320a526a2d89e9b3581b43a4d6d69f48a3805ae10f3ee"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "86ad0181f197069c29599e5dacdc85f67cd806cadb789322f2244e16a943daaa"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "27d9d91ddcb6a0db2d810bb64ec854b65dbb82c5d5108b305312470ac306b524"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "05709737f4e542813dfacbc76a0d2fcac3058097f1ba07d34c9cc1a130dfb9ef"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "319ea8bc36e7e13e7076aff7826ddbdbe6c720f36f11f40f2117799b3416b2ba"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "eabc05751be3d4f7e8adfa616c940f9d3665ea16ced931798b0af37516ad3523"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "b1a5401e1a75f1a96c3e998b6b1d12c20e8347d2a10dd1580c10e9be4ba6efb9"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "22faa8c67733db65eec4a3c23a9d0624242120b4cd93c3b780b2367d7b469b99"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "c512e69f09ba692cd80f04d0af24ff1d9692ec036410ab8c51afeba349cd0961"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "0875c1b85437dc9b1db574ad67a7cc4f77c32f65f6d18e9df92806cbcbe43b67"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "2d35913bf7f69f7c5833118271ed8c5efe2ef687b73631ce0ec8d3147efe3683"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "87f013fd415f9bf780991103da3f80f6256839f74372c32c31e420a23c14b017"
    },
    {
        "source": "88b1deea6a18cfd0d1df1f0048d0946332fe61d1adc2bacb25e5f6a774b56cc5",
        "target": "6b123c1ad3ebc20371f328f870e2e07eb6695a0ea1d05475bba1aa99c7d26826"
    },
    {
        "source": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "target": "27350bee82b675937248d1997ff6117e08006ac0a255911a446d127d6703d36f"
    },
    {
        "source": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "target": "9d09ae4f202af39c2a8b38fe148b190e05a50754dfe2065a1de99aacc5ef9a47"
    },
    {
        "source": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "target": "a06749add4433870110369430fd2d2b03a148397f2dfbc48fb0dd7991c0a26c2"
    },
    {
        "source": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "target": "f038112d91e2783a036ec44409e4d13fd6f046ce9761cc40b09ec9ba47c5c49f"
    },
    {
        "source": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "target": "a6c605d42db7bd4748543a359f947b361b96b62833b9efe0b4b37668bb00bf8b"
    },
    {
        "source": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "target": "3c1fd26554d38c76bdc83ae838d305dbc9594e180b53a46ecd9c9302345f21e5"
    },
    {
        "source": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "target": "822d6166ed23fb28b3fd25ccbd9f0c65458ed6ab08d4a01303faa2f3b3fdbc00"
    },
    {
        "source": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "target": "3a87646920cdf17d264b4b880f9f4748d5f8877c7974b1426232e48f48c748c4"
    },
    {
        "source": "37e1d3b955938bd146d7f3f6dca681f692db9821639ad54d0c6599d9cf9e6a34",
        "target": "c1f2ef97b3f6d4ee26ef7bfc35fb3ece4b56557c398e5711646326df76a57518"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "c80815fca9f4d24485de8db3f414d0de5f948e5b68a4042cd0c1007a6bfcf122"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "82a34f1e2063f5da6210c80d6c71c4cbda8d2ce72632e1e56cca8da8f9118066"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "40a9219d8ba46c68e99b2132f9238ba55c196555ed4b236810e5730a801e2058"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "6b4f25aad57c8bef5b5368e922a43f8895b6a201212cb4eb5b2be418b9c8022a"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "545e970b972ecaf8c85af30466060895d0faf65a1a2d4a075e596036d29afa81"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "224ba4bd6cc4c5c9f62d04fbd5fa9c47e076749a18e13c3ca4df4e5dd8db1af7"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "a1cc46677cd33ab55118e219303dfac03da90d56c3527342bb62d6d42b773488"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "ab0f4d116ea2909deaa370848f51aa4407d448679dbaea7bff93ad6b50a8187d"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "02c545db43902bab8cbc906ecc9f605bc6db98cea2b3ab9044c0bbddec982412"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "7d81e495cb5e05d0f6d772d5f920d893e5fb27a05f48694b29f47421137fc547"
    },
    {
        "source": "b933ef6f1f8c0d87e64bc357cfb739c01e97b49f9a643d4bb41d7dd7c6bddb0a",
        "target": "86e2c74db36890b4b742ae47d1de40ddc7835937e59f32725a982d4a94c25f3d"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "55fb2e0ecf6fab98af7297d75114980586e395397d0ad4844ae40bbc3749517e"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "449537c4e19e4ce43338c4ef8d58cd55bae60df7d3d3b60126e63b169020e962"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "1a468cfc79f9baab840abb0c6c17a2c3447d7d1ff281c576f773593c56cbd775"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "1c6ba1f2cf749915857c746bb34ff615ce8f180881d547478edff7094658594e"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "86e2c74db36890b4b742ae47d1de40ddc7835937e59f32725a982d4a94c25f3d"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "f3440de58e7c4ed32b161b22c4d394816d4618cb5ed57bf33c19df236186c83d"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "d9e99bbf046803fd25667dd417edfab702ae5018b6c24871aa07a2694c9ea01b"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "c948505d6d13fddee3131dad7e6c1b296f8a49767b22476877ce2dd3c1700e5b"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "7502a127930c5c4f88a95ef92ad8ad3b647daad9e5faa0644622bc1074e3d4a7"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "4340d8871d915b17ee4760a3404b6f00f1d4186c4df07209fbaf695742a77443"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "efc4f41baa72497cefb55d86f04f8adf3f9283e016cacef87e4fc4a8602b9053"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "a74cc55e5569a51702679902810851a17055423397f18d4bae41551748da3c8e"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "44ab5bedc2fe10d0f9f5c11d98677da4c53488f06405be2d39d564d4846de803"
    },
    {
        "source": "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        "target": "73cdde40439c3bbf9bd4efcb643a282276bbf894308b0b6e8101d1c70a4ce9f1"
    }
]

export { nodes, links }