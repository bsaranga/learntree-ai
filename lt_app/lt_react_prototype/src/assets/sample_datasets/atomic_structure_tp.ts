import { LinkShape, NodeShape } from "../../types/GraphTypes";

const nodes: NodeShape[] = [
    {
        id: "root",
        name: "atomic structure",
        incoming: 0,
        outgoing: 9,
        sharedNode: false,
        x: 50.95136604423925,
        y: -208.8164309825438
    },
    {
        id: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        name: "electron configuration",
        incoming: 2,
        outgoing: 3,
        sharedNode: true,
        x: 501.87402732122433,
        y: -441.1981136941373
    },
    {
        id: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        name: "nuclear physics",
        incoming: 0,
        outgoing: 9,
        sharedNode: false,
        x: 402.164138252947,
        y: 475.4599462886272
    },
    {
        id: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        name: "energy levels",
        incoming: 1,
        outgoing: 7,
        sharedNode: true,
        x: 324.57683576137794,
        y: -274.72904155689133
    },
    {
        id: "67f99acad2a0aad4d7ea81a7e75a19682bebfc0c6af6a8becb2baa4418af9375",
        name: "wave-particle duality",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: 225.95889297021432,
        y: -290.7841705730502
    },
    {
        id: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        name: "atomic models",
        incoming: 0,
        outgoing: 5,
        sharedNode: false,
        x: 215.86058231803034,
        y: -388.11676106640135
    },
    {
        id: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        name: "elementary particles",
        incoming: 0,
        outgoing: 9,
        sharedNode: false,
        x: -491.01433477754017,
        y: -225.5699191751948
    },
    {
        id: "8df6e34d666029da7abecf291d7e0757e5aaca2499ade40cc8b78ebdfbad9f20",
        name: "electromagnetic force",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: -365.68572701241794,
        y: -252.496385938926
    },
    {
        id: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        name: "quantum field theory",
        incoming: 2,
        outgoing: 5,
        sharedNode: true,
        x: -545.3280883640571,
        y: 19.194211364905687
    },
    {
        id: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        name: "atomic orbitals",
        incoming: 2,
        outgoing: 7,
        sharedNode: true,
        x: 394.2492414429941,
        y: -469.9057840946081
    },
    {
        id: "4d5863a209b93206130ccdd65d2e7596b2e22c28a43aaadcee6f072c0aaea698",
        name: "angular momentum",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 392.3286924478021,
        y: -526.3359212878559
    },
    {
        id: "4533caf52c04912791442101ce903ebb9b70cddb96803a67a52bffa2d064f288",
        name: "orbital shapes",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 463.7674380651835,
        y: -465.16308742074483
    },
    {
        id: "df165792a7b7bfc7d6d38419ef5401c00167c39147fe9c3c04618e6e019ae03f",
        name: "pauli exclusion principle",
        incoming: 3,
        outgoing: 0,
        sharedNode: true,
        x: 422.5752416008688,
        y: -388.72607172075664
    },
    {
        id: "4928967b2516db34aad8b4d45fe22846e6a2a32845d1bf816a46a91ca499dd31",
        name: "hund's rule",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 464.1605013741897,
        y: -500.22131600827714
    },
    {
        id: "fdd4a16124ba7007c6d8fc455090ba44a3c96fa13fe889f9a2251cf7601a2221",
        name: "aufbau principle",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 485.1070938454818,
        y: -483.50729550382766
    },
    {
        id: "7d4c88bdf086cce23d3f38ade6d7f147b1d9a0e80c8c1e1a1b95de684c1f88a6",
        name: "spin magnetic quantum number",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 489.2427943549378,
        y: -508.3651831240642
    },
    {
        id: "0b8f8e93ec0f82cf81f7b8328b07bd5d20451673c6928c154070d6779d4b9916",
        name: "orbital hybridization",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 418.594777229835,
        y: -523.058770045337
    },
    {
        id: "eacae1f5de5f7420a8341ae3c8798e3ec72d0d2020d559157f1cbe6021217a59",
        name: "electron shells",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 560.5139270192791,
        y: -431.10576615596756
    },
    {
        id: "5cf30cac52eef6a6ddc1c5eb469798e68ab0cb3f06a95e690e135a5783583ead",
        name: "electron subshells",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 554.1816661115565,
        y: -478.4285192295929
    },
    {
        id: "885efa51207a4f29ef2211e0700aaf4565598be2f2ee8fecc23b5bdbf02f5f66",
        name: "electron configuration notation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 565.6023210457655,
        y: -455.97822421870046
    },
    {
        id: "18dfae7a37d8900c2241dcb7d0a4763a31e88789e480a2c85882b6e4309c1d60",
        name: "bohr model",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 266.74320189181634,
        y: -333.178499472625
    },
    {
        id: "a5e6d3b5ac7aef8534969630f4c258fd59fb83e9ca51a4000e2415a38a0827ae",
        name: "quantum numbers",
        incoming: 3,
        outgoing: 0,
        sharedNode: true,
        x: 291.044847939405,
        y: -480.509756648288
    },
    {
        id: "14de6f536dce905c2c23b5978c492315bf1c5235ded655474bc3a7f8d62c2f94",
        name: "energy states and spectra",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 329.42095280106025,
        y: -231.27269793086984
    },
    {
        id: "ad6323f6c51736f34596da65160187d7dae8b4bb1ac8f84811b4b4f6695aeb99",
        name: "schrödinger equation",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 333.0379152661869,
        y: -342.54259172833434
    },
    {
        id: "1a468cfc79f9baab840abb0c6c17a2c3447d7d1ff281c576f773593c56cbd775",
        name: "heisenberg uncertainty principle",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 361.38897581615777,
        y: -336.91331645086495
    },
    {
        id: "e085d00f06ec5c4662890a0ee7d28d8857cc18455e5a1be58bd705de009d1ae3",
        name: "orbital angular momentum",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 373.22261749501706,
        y: -269.56718627341155
    },
    {
        id: "75b7d34487eb9b33d4a0505145b81b8787f11218e2f26cd4610a2b0eab54f1c1",
        name: "spin quantum number",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 361.9374394742283,
        y: -242.2549943153022
    },
    {
        id: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        name: "thomson's plum pudding model",
        incoming: 0,
        outgoing: 9,
        sharedNode: false,
        x: 34.558307708563476,
        y: -1034.2373440727515
    },
    {
        id: "a2d3ba6ba53ad147160de12104460f096f8f7c26b4d9ceb238ce3e24f884dcf0",
        name: "rutherford's nuclear model",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 175.18192583042142,
        y: -412.5401482999573
    },
    {
        id: "f0bcb2b1fe17a631d993db12a0c57da6c031f5d4d37d37d7524b4acd027fbc0e",
        name: "quantum mechanical model",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 200.21715218381547,
        y: -434.2405571339099
    },
    {
        id: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        name: "electron cloud",
        incoming: 0,
        outgoing: 2,
        sharedNode: false,
        x: 340.6761730472997,
        y: -403.4746413777422
    },
    {
        id: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        name: "atomic nucleus",
        incoming: 0,
        outgoing: 1,
        sharedNode: false,
        x: 281.0792073519852,
        y: 384.3024562992374
    },
    {
        id: "b51953ba94db22e725586b89075e5ce282b5cd7c3147903b9101c2eab8bc277f",
        name: "leptons",
        incoming: 3,
        outgoing: 0,
        sharedNode: true,
        x: -615.0256941008695,
        y: -246.77616663144042
    },
    {
        id: "c603cd5ba3b12a1fd15abbe27a82d2d4de8f9cfd11eee0deeb2342a16c219f6a",
        name: "bosons",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -493.6214034343833,
        y: -278.31488501755763
    },
    {
        id: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        name: "standard model",
        incoming: 1,
        outgoing: 8,
        sharedNode: true,
        x: -697.3933786599838,
        y: -162.97076756913432
    },
    {
        id: "d6a8c66847ee12ef781a44e6f7a0d2ee43112567c4576861a744f4c340e31a00",
        name: "hadrons",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: -484.0380070228498,
        y: -22.69345768430964
    },
    {
        id: "3ce2786ec9da2bc57da2c2d19a62689e2eedcd289273e832e48ff63701284797",
        name: "gauge theory",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: -537.6248308884175,
        y: -120.43579551371312
    },
    {
        id: "7f564c9e057e24ad5d673db45a508dd38bd1f197b27078400932e9f3ec1b6494",
        name: "particle interactions",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -467.1628522227023,
        y: -267.1032077189966
    },
    {
        id: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        name: "fundamental forces",
        incoming: 0,
        outgoing: 5,
        sharedNode: false,
        x: -592.8275457692457,
        y: -374.1563701539254
    },
    {
        id: "4b65f8679e5f332276cba3892cce411b1a5c677e15fe338a6af82791b260a3e7",
        name: "symmetry breaking",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: -546.3692461718956,
        y: -325.38752667670775
    },
    {
        id: "edf9e42621d911c833701df5c031bcc7a2f9b057b952f35f9761f39842102571",
        name: "neutrino physics",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -520.8474047819983,
        y: -263.6082894601675
    },
    {
        id: "75cb0d27c3feaf72cb4038ada5e1a02304ce33da642ffbf1edfa3b5fdce7b387",
        name: "gauge bosons",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: -677.1216332451504,
        y: -294.4240631195189
    },
    {
        id: "e83db4fcc72d5ff5360a887cea01911d91f7f91e9dd2792c923a87a4a21e48e4",
        name: "higgs boson",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: -844.3705288934012,
        y: -192.40918630130832
    },
    {
        id: "44ab5bedc2fe10d0f9f5c11d98677da4c53488f06405be2d39d564d4846de803",
        name: "quantum chromodynamics",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: -469.37515234495504,
        y: 70.5269288385102
    },
    {
        id: "0ab4efc89ced12907cf9063bcc32ef2e3e8b2930e3025dd974478fcd1563810f",
        name: "electroweak interaction",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -754.1887739697582,
        y: -152.55317171657697
    },
    {
        id: "8a3c6e71c0566ad244967ee646c2aa3eb7abab84b2c475b4dc071de378b365de",
        name: "flavor physics",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -732.2651708973342,
        y: -208.73495537966073
    },
    {
        id: "d80b652f3afb2bbf825763e02b6261bb53b426318cc688f9499e69ef01cf9636",
        name: "cp violation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -752.5937436879351,
        y: -197.05455237329178
    },
    {
        id: "034a86f9924b4b8a7089b6b5b4ecda4d2228fa6c3d0def61f372a8ab1d847538",
        name: "neutrino oscillation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -760.5602055444315,
        y: -175.50153487622083
    },
    {
        id: "5120c1126c9595cc1374cd6a6880ca6d4c9bf6a7f5a34e80f9659131d534c2f8",
        name: "renormalization",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: -675.4871306134805,
        y: 0.4935936997569338
    },
    {
        id: "ef27b6944f86d136fa030d753925667bfa61fc2e3011cfb2be24d732d284225b",
        name: "weak nuclear force",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -635.5115070351848,
        y: -437.4706657592552
    },
    {
        id: "d4e3fc7b0477747da28f05c27af9f1ab8e70cd60f729a2813f410fd39eb466ac",
        name: "gravity",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -585.6036206843027,
        y: -430.91543666243905
    },
    {
        id: "396cd6b2f2fc625edc6c20c78eb6d83aaf3c00e10c6f71198aad17081095e7aa",
        name: "quarks",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -608.2890892647123,
        y: -439.8213376536387
    },
    {
        id: "556c2d6d9fb24c5c7feba58a17ff541d28b55a9d4fb9fa7efc6c51ba88f818b6",
        name: "force carriers",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -649.7714639393665,
        y: -406.89764778054086
    },
    {
        id: "354d14688f3629ed46337d3fc68fbc62ec966b42c39853be26d5185b6744df7d",
        name: "grand unified theory",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -626.3474901524561,
        y: -416.4846957736438
    },
    {
        id: "213a36fe69f7915f67dabbc8ffeadae3099ff13e6a9f87ff1fd4981c7327f853",
        name: "path integral formulation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -590.2050336496523,
        y: -1.777151542860782
    },
    {
        id: "d3aab3fe84ff852b5f02412849c6216ed3fcc141deb0b15c3da9086c1c2b1e57",
        name: "spontaneous symmetry breaking",
        incoming: 3,
        outgoing: 0,
        sharedNode: true,
        x: -671.9061372624116,
        y: -71.27160400683351
    },
    {
        id: "2ba2a3f0324b946e39167b214c47c1853c49262b6538ade5d3ad0421ab82b9ff",
        name: "non-abelian gauge theories",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -599.5324119519188,
        y: 25.777850721777348
    },
    {
        id: "191ebe045597722a68b36e21d1fa529af443bc7c63ef966a3ece7f87e01eaef5",
        name: "perturbation theory",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: -788.0535795592978,
        y: 150.48395179694472
    },
    {
        id: "dc7624899a7eb51abaa20654e1cbd0b60570aa7e826dedd121ab5eb42e7a4d69",
        name: "feynman diagrams",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -587.0748243384222,
        y: 50.612732561110974
    },
    {
        id: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        name: "nuclear forces",
        incoming: 1,
        outgoing: 6,
        sharedNode: true,
        x: -171.7570771452112,
        y: 286.74407555837195
    },
    {
        id: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        name: "radioactivity",
        incoming: 0,
        outgoing: 6,
        sharedNode: false,
        x: 682.6400576978342,
        y: 777.4407944748609
    },
    {
        id: "40a9219d8ba46c68e99b2132f9238ba55c196555ed4b236810e5730a801e2058",
        name: "nuclear reactions",
        incoming: 3,
        outgoing: 0,
        sharedNode: true,
        x: 487.6867136663492,
        y: 615.1161038578365
    },
    {
        id: "6b4f25aad57c8bef5b5368e922a43f8895b6a201212cb4eb5b2be418b9c8022a",
        name: "nuclear fission",
        incoming: 4,
        outgoing: 0,
        sharedNode: true,
        x: 585.2704280779989,
        y: 674.3801328270458
    },
    {
        id: "545e970b972ecaf8c85af30466060895d0faf65a1a2d4a075e596036d29afa81",
        name: "nuclear fusion",
        incoming: 3,
        outgoing: 0,
        sharedNode: true,
        x: 593.1223115592031,
        y: 713.4946263331781
    },
    {
        id: "ab0f4d116ea2909deaa370848f51aa4407d448679dbaea7bff93ad6b50a8187d",
        name: "nuclear decay",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: 161.42998657852382,
        y: 385.777099664617
    },
    {
        id: "7d81e495cb5e05d0f6d772d5f920d893e5fb27a05f48694b29f47421137fc547",
        name: "binding energy",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 436.7400091076675,
        y: 604.915127501363
    },
    {
        id: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        name: "shell model",
        incoming: 0,
        outgoing: 8,
        sharedNode: false,
        x: 565.5992024216872,
        y: 152.31377706368065
    },
    {
        id: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        name: "liquid drop model",
        incoming: 0,
        outgoing: 4,
        sharedNode: false,
        x: 514.324582780261,
        y: 535.1835714495996
    },
    {
        id: "f645b64b1c76051d7b1e085404ebaa0f51f8d5a97b0cbcd40b500276b63a8d7e",
        name: "magic numbers",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 433.1087465464994,
        y: 272.21276902825065
    },
    {
        id: "9666ea5a26e08e9fb3b50d81b1a423476d9a85dfbc672bec4bc3d1c7f49b4feb",
        name: "nucleon spin-orbit coupling",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 588.2449181251664,
        y: 191.88049913189295
    },
    {
        id: "4ade80d30cabdebb50d01e8dcb4acc7a83d2924fc46eff269eddf4d5c539687b",
        name: "nuclear deformation",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: 645.6305118978044,
        y: 255.41689246812624
    },
    {
        id: "88518f67c8af4b9ff4994378da8079ed10d497494385843c11ba3853543ae8e0",
        name: "single-particle states",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 599.8518631643253,
        y: 124.04376285255734
    },
    {
        id: "cfac6c96e764cb86536da4c1e19a0730d18ae7881faac95bcad2de96cc108f6a",
        name: "shell model hamiltonian",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 612.3114713121497,
        y: 175.1723103156438
    },
    {
        id: "11f30c3bb24b914635382485bc6246c1b75339e4db4568bad5a7f45a3400a024",
        name: "valence nucleons",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 687.8581959561452,
        y: 92.32751377766735
    },
    {
        id: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        name: "shell model predictions",
        incoming: 0,
        outgoing: 7,
        sharedNode: false,
        x: 764.980272249511,
        y: 25.594545729642
    },
    {
        id: "57a24269a0cfc47dc13ae3957e702d630475ae660abc91ab45fcf0dc3d8016f4",
        name: "nuclear excitations",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 617.7898036566665,
        y: 149.23852868532018
    },
    {
        id: "5f96034634faf297b3b33860234f606547bf14b80eae67b8ff11426053f1d259",
        name: "beta decay",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: 666.8384924858033,
        y: 720.6695054201856
    },
    {
        id: "10ca26d7ac45153210f262a6df327f0fd313d1d0c184c62ef22067b659bc9495",
        name: "gamma radiation",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 748.6535467722924,
        y: 830.760378159699
    },
    {
        id: "02c545db43902bab8cbc906ecc9f605bc6db98cea2b3ab9044c0bbddec982412",
        name: "half-life",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: 803.0320564879725,
        y: 921.0033614894452
    },
    {
        id: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        name: "radioactive decay law",
        incoming: 0,
        outgoing: 7,
        sharedNode: false,
        x: 897.7347202321447,
        y: 1041.077883467187
    },
    {
        id: "30623d5d9dc797e1e10859ea4227d37da204922cee6c90e09a45874388e7f8d6",
        name: "radiometric dating",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 736.0670469206469,
        y: 790.1403568125392
    },
    {
        id: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        name: "isotopes",
        incoming: 1,
        outgoing: 8,
        sharedNode: true,
        x: 556.0947272000868,
        y: 762.0309850905008
    },
    {
        id: "c43ad040e53060977b21082e25ef61736d5fdd2da82225c317f5dddde33d07b4",
        name: "neutron number",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 507.7344763981683,
        y: 783.8796641141533
    },
    {
        id: "455526d525c67a0153f5e46d9ed1361b6aea9ee20d68a551d5c8d3ff3c9d4dd8",
        name: "stable isotopes",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 601.0139749475575,
        y: 791.637330797603
    },
    {
        id: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        name: "radioactive isotopes",
        incoming: 0,
        outgoing: 4,
        sharedNode: false,
        x: 718.2216398244889,
        y: 862.8395414719024
    },
    {
        id: "3ff455b816096ef658c7d6973d035a637c28cfe5e7f5425ebaced9b66723ead2",
        name: "isotope half-life",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 539.0766514831416,
        y: 825.273267533484
    },
    {
        id: "d4da07488499e2f26369cfee8ad23d6b956fffbf0fedce788ec46feb4b8a33b1",
        name: "isotopic abundance",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 568.1728811164691,
        y: 834.4615648819399
    },
    {
        id: "dca1c9cdbaa713fd2f08495fd047e4ab0d942ca40389ad5a77a13ed0c1dad142",
        name: "isotope separation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 563.5135998383041,
        y: 812.3852119300797
    },
    {
        id: "934059dab9730e2d27f5ac75ca76f9468357c9db3d53fda719f382e4b5da03d5",
        name: "isotope applications",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 591.8545069548189,
        y: 816.1921954539692
    },
    {
        id: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        name: "atomic mass",
        incoming: 0,
        outgoing: 4,
        sharedNode: false,
        x: 480.8134417728052,
        y: 710.8930544039848
    },
    {
        id: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        name: "weak interaction",
        incoming: 0,
        outgoing: 6,
        sharedNode: false,
        x: -451.2743983093595,
        y: 32.677578188572426
    },
    {
        id: "2846f521e0e7ee0daf4ab8e9d21545fb5ceebbc7e06fec6c047f2166a0e08c91",
        name: "w and z bosons",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: -377.47687615980817,
        y: 80.42675980469613
    },
    {
        id: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        name: "quark confinement",
        incoming: 0,
        outgoing: 6,
        sharedNode: false,
        x: -456.2107851362186,
        y: 207.78697426748133
    },
    {
        id: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        name: "nuclear binding energy",
        incoming: 1,
        outgoing: 7,
        sharedNode: true,
        x: 75.58475766968404,
        y: 482.3626467157573
    },
    {
        id: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        name: "yukawa potential",
        incoming: 0,
        outgoing: 8,
        sharedNode: false,
        x: -507.6137455998853,
        y: 402.1083969884941
    },
    {
        id: "d8b8d2087c7fd965a0d424f62ca51f5cd9a971019047aaeb966bf073d7114fc4",
        name: "meson exchange",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: -341.5116978195795,
        y: 362.6167695211695
    },
    {
        id: "ad61b1ea3265539258cf69a71b07ab3248b7f9cd0df23d63ae2f9e5669293147",
        name: "mass defect",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 478.1875471418631,
        y: 761.0101822207635
    },
    {
        id: "5ce59a5aada46336ab04e0213d82d0c2605238926c4a0cb29b1f4a2f4840c32d",
        name: "nuclear shell model",
        incoming: 3,
        outgoing: 0,
        sharedNode: true,
        x: 333.1683409730252,
        y: 549.8321775634327
    },
    {
        id: "ecd5ef12102130a5e0cf52ea9b944f32c1ecfb01ed5e23092dcdb4390c7bc465",
        name: "atomic mass unit",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 453.6629838293368,
        y: 767.0083295013668
    },
    {
        id: "b8d1234053067bd8e54225fc1649c29204c63ae8fcbeffcf1770d61b0de92dd6",
        name: "mass spectrometry",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 441.4477518170124,
        y: 744.0631816813388
    },
    {
        id: "a0569b6bfb1f6aaf0be66e17715e7af83823d3fc7babc5fac833bc0f8950f9bc",
        name: "transmutation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 748.0179490094154,
        y: 915.3958717298493
    },
    {
        id: "47fe8d84360fede9fc1c8cfdfacebeab1a2e540767c39027cf75cab6cc958a3b",
        name: "decay chains",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 824.7200467836111,
        y: 976.2680175115827
    },
    {
        id: "dd4ab205dd1d84500f1a08b5c6bf416eba28211e64ac93702355a2d1f6dcfb5d",
        name: "isotopic dating",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 722.6879790103573,
        y: 922.5669277731668
    },
    {
        id: "43813df8475ae43beb53a3550a3bcd3471a96820636c34b388c6490e6d8cd3d3",
        name: "neutron-to-proton ratio",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 766.5920813291848,
        y: 891.7954522893579
    },
    {
        id: "a51879246e6ef15eda522252edb26b67a4a9f1dc5c2a0351c91cf8fea5c16c7c",
        name: "semi-empirical mass formula",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 288.46891097465686,
        y: 523.7235623820986
    },
    {
        id: "07c46a07bbe5c7116ee9ad3ca465af35dc30c9b63a893037e108fc4fe5f43390",
        name: "alpha decay",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 557.607784244067,
        y: 515.7693402225552
    },
    {
        id: "4b201c98dae48eb7d57de66e6d94b9d869b127451fe628e64ae35dfd77aa158c",
        name: "gamma decay",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 552.082460225859,
        y: 565.4299725493669
    },
    {
        id: "bb6d075769e444828cc5598141be715556c9181d9a77ac7ceda2fd28d2c918ee",
        name: "surface tension effects in nuclei",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 567.841002302456,
        y: 541.7958917569794
    },
    {
        id: "02112ca3d6bd5f12e93012a1e637e81979d5e369382cd5fa42b3fd4f44e88978",
        name: "types of radioactive decay",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 954.151985570124,
        y: 1088.0237825950658
    },
    {
        id: "46cb7e1bea3dac3a02f30b09b2c34ab51a4858023581dfcdc5f098e214fbfec3",
        name: "decay rate",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 933.4641057739835,
        y: 1104.7430429952108
    },
    {
        id: "717650485cbde2cba3e83202806da1d4f923606e6bd01438bba5e1b0361b475e",
        name: "decay constant",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 952.816443150119,
        y: 1041.039009605334
    },
    {
        id: "9dcc7ce5b51fc6e358c6cc342b6c086ae06d17dbb12d1b7e24c0db4823834450",
        name: "activity of a radioactive sample",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 889.8329790235853,
        y: 1094.6501144608878
    },
    {
        id: "23debf5aa8f826c95bf9e7ec22583422cfcd23015b286a6bd5038423e686298c",
        name: "bateman equations",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 929.808544057577,
        y: 1078.185847678706
    },
    {
        id: "9a0aa0a755653fecdb10c6e7dafd4323a89f358ac05e2af5613fa223583e6649",
        name: "exponential decay law",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 908.9742319746089,
        y: 1106.7333968360756
    },
    {
        id: "b6a65b4aa4398b4f3d801b12dbc52f19030f7a89e37bef7a1abc0004366d2c8b",
        name: "detection and measurement of radioactivity",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 959.8735768991697,
        y: 1064.1040864434704
    },
    {
        id: "4648ff475220bed896ca4d6c1ba019279e0c6819982479655924a1e721db357b",
        name: "binding energy calculations",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 38.14684648915245,
        y: 510.51262920694154
    },
    {
        id: "b6f147a484f45e3eb89ce3f37a9ec48ffa0e5c15bb88592d047025723b08ddfa",
        name: "nuclear potential energy",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 107.91525669154998,
        y: 516.1060403509919
    },
    {
        id: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        name: "mass-energy equivalence",
        incoming: 0,
        outgoing: 5,
        sharedNode: false,
        x: -265.6941232177581,
        y: 407.8433944741633
    },
    {
        id: "2922a4678695ee7b35e355cb607224a0fd64df61fcde942f5d1c769bcaf0af95",
        name: "nucleon-nucleon interaction",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 70.72764779919828,
        y: 531.479246055271
    },
    {
        id: "6bd3d59827401f736dc310af3e5e87cde7833a189faf37282aab9c61bd1d673d",
        name: "beta decay energy release",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 91.46569725989622,
        y: 540.0614011178224
    },
    {
        id: "ee1f7432d15373637ee6b49986eece6ebf012a71085037ee94bc2be9315d8fd1",
        name: "nuclear reaction energetics",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: -93.99388592594225,
        y: 466.3338994404773
    },
    {
        id: "dcc965e10f8462347078590aab80510875d9253b621eef95de074740a0cd5cd7",
        name: "nuclear fission and fusion energy",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 49.044329153200934,
        y: 537.2759990015008
    },
    {
        id: "57628aa3e40d8036859fddeab2f76127c9e084e8a72e63fde7df40aec5e3c77c",
        name: "strong interaction",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: -577.0113563803374,
        y: 278.37029541169363
    },
    {
        id: "c51d9134a5fad6bca56cfa60df9cb145b8f709530d6440feda8d1c98e3df0ad6",
        name: "particle physics",
        incoming: 2,
        outgoing: 0,
        sharedNode: true,
        x: -490.9517095829421,
        y: 337.13948018378915
    },
    {
        id: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        name: "quantum mechanics",
        incoming: 1,
        outgoing: 5,
        sharedNode: true,
        x: -655.9248836459063,
        y: 144.077517605121
    },
    {
        id: "69982ea944e13fd9d744a813721de66084bb8a4bbd9e027a2bd59305bcf57aa4",
        name: "nuclear force range",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -562.7595004364266,
        y: 431.61020041545265
    },
    {
        id: "3527cd794aa308ab3a1997f2ac518b6bbea247871f65922d39f90ae2edb61a28",
        name: "mass of exchange particles",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -535.9671794537787,
        y: 448.4400615498585
    },
    {
        id: "6b90c840c7702e13a618055a0eac35b77ec0629bfad2b36afc86b83eb6bc7a81",
        name: "yukawa coupling constant",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -506.1747905810095,
        y: 462.84466729018357
    },
    {
        id: "3222387764c190962791f90920addaf8ff8025c8fd86440c78398b0e926724fc",
        name: "screening effect",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -530.79153837378,
        y: 472.70637811586573
    },
    {
        id: "3bc1e06c94b089f2ea4a1181019acc83272e4f39de4169d82675488d7a684669",
        name: "exponential decay",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -558.472570295077,
        y: 458.20920985770084
    },
    {
        id: "c328735c3f246a0b30cdd4df285da7a4943ca45551920dc983ba57bd8d62ec01",
        name: "neutrino interactions",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -414.65292180026415,
        y: 54.720629407326676
    },
    {
        id: "2cbc3dbb39a5e80fcd43a894a0d4c0a29354ec73b8773cac0d53a064c84c74be",
        name: "parity violation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -404.2661529991862,
        y: 18.1555806221527
    },
    {
        id: "76f36857aef087066016908ddb8041ad283ce31a5a5cc922ca06896ab904614a",
        name: "lepton number conservation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -490.75738891162376,
        y: 46.97703836566199
    },
    {
        id: "bb6e2bbd7246cc8fcf978174a005234a93a6962a5897d264a7127b837c2fcb8f",
        name: "charged current interactions",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -450.3876892523419,
        y: -11.221920566101552
    },
    {
        id: "e57cca814602fc5b12f129981099b0d35b0ba69abe2321b71668ec61fa0e3938",
        name: "neutral current interactions",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -420.78622756537027,
        y: -5.76064830830706
    },
    {
        id: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        name: "electroweak unification",
        incoming: 0,
        outgoing: 2,
        sharedNode: false,
        x: -584.740646285855,
        y: -122.00282347679752
    },
    {
        id: "907b7390780c0c45f8c1a1824c17669787105b8935532edf7fde09343bb24466",
        name: "color charge",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -465.5396248718743,
        y: 263.955298434887
    },
    {
        id: "0551a15f7ba63af74eee39f176d50c5e184bfbe3e7b6cc21cada9a59bfa75b2d",
        name: "lattice qcd",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -442.2473029334803,
        y: 255.91522916865267
    },
    {
        id: "992ab1efb79f84064ccded71515cb91f2b0febf9607935a4ea5819c89ccae2ef",
        name: "qcd vacuum",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -420.828739620469,
        y: 234.7266206214764
    },
    {
        id: "a32a83e1967cb48a92b33a4e0e77f03e623581809bd54cdd5c6ffe493c0a5bd7",
        name: "asymptotic freedom",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -503.0221477976847,
        y: 210.5997636690548
    },
    {
        id: "5f6a28720854da6e5c677acc4d8dea31728d43dc4724887933edf80df634d856",
        name: "quark-gluon plasma",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -486.9995304312915,
        y: 253.4430664233268
    },
    {
        id: "bcdbbc55409ecbd9efc3b17ac7e1087926fceb216d1610b169ad03c3a316d752",
        name: "confinement phase transition",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -504.7441330176853,
        y: 237.36468240028245
    },
    {
        id: "02568cb188ff89a930ef117047867dfccc0bfe8c54f2b8e7d5a5bccc447abb9d",
        name: "exchange particles",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -712.4052094392831,
        y: 139.53121802345188
    },
    {
        id: "c5299818085546245a99e4be0f1651af033651be36ca0bf7631181763d146f27",
        name: "meson theory",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -689.1705935467445,
        y: 191.86298385573872
    },
    {
        id: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        name: "non-relativistic quantum mechanics",
        incoming: 0,
        outgoing: 8,
        sharedNode: false,
        x: -1014.2388113331809,
        y: 255.09942533053078
    },
    {
        id: "a73bda7f1dc3e58ce8fb389a189dc7c0962119d786620bfe591de500d3f535dd",
        name: "scattering theory",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -710.3709598413657,
        y: 183.44532806921703
    },
    {
        id: "53a09f33f54b18b6b6bb7508383f0faea4e59e5aa20b76cad82b5ca905f76233",
        name: "gauge symmetry",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -719.2727207455763,
        y: 162.1691948764466
    },
    {
        id: "de613869df049f5f6cf39b3ea0f739175ee94447051aef82f9879f64d690b412",
        name: "nuclear shell energy gaps",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 829.564414575503,
        y: 46.93372994227857
    },
    {
        id: "dc0d56622e5b669ebfab116b04efc64321fb7876f7fbdedbd5f3bed7be3a4b64",
        name: "spin-orbit coupling",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 731.5803715845273,
        y: -280.81296171571734
    },
    {
        id: "7bbc651ca4c9d1b84acf7ec32a5fa2ed02ec42e87405ac2ea96af6deaaa8132e",
        name: "single-particle energy levels",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 823.5277006426387,
        y: -4.902775713772385
    },
    {
        id: "7c081a0e94676622a84be12a94b453d483e34b6c7bd8e89198f34f72ae8988d6",
        name: "shell model configurations",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 813.3298389931853,
        y: 23.769372013974632
    },
    {
        id: "a09d0ca6c7ce0771b68804fb50d00065a8e3e7b56937cd0ca4b028908bad3a44",
        name: "nucleon interactions",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 799.7776801081673,
        y: -13.317613133557682
    },
    {
        id: "5a9585f75354ece839bc843bbfeacc86ac8b2465968f22aaf4f8a59c1dad0ff0",
        name: "nuclear isospin",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 807.1435920242095,
        y: 59.92877554509327
    },
    {
        id: "8837cf36aa1dab6069b43d75bce702879753157213b40522c25948ddf95e345a",
        name: "shell closure properties",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 837.5015916741253,
        y: 18.657709698143904
    },
    {
        id: "771e49167da55cc5d7c31a0586fddd78947e5887a7bdadc07244c85ae8747469",
        name: "glashow-weinberg-salam model",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -624.2185019324024,
        y: -151.35283650892464
    },
    {
        id: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        name: "higgs mechanism",
        incoming: 0,
        outgoing: 7,
        sharedNode: false,
        x: -931.4781749495307,
        y: -195.61608319641607
    },
    {
        id: "50b2676afbe30c833f43fedf384f115302474c88365501ad94ba93aec48777c6",
        name: "higgs field",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1001.9511944157688,
        y: -231.4952968139786
    },
    {
        id: "6c7db0edc706ecec97dcb6f8a9439e25f71e9c519694aa068ed658ce7cd3a119",
        name: "gauge boson mass acquisition",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1009.5475997719794,
        y: -208.13694605291928
    },
    {
        id: "c4b69a07697de6f07a8887cb214e26889ea11aac193f5f52da103b980949c994",
        name: "yukawa coupling",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -961.8746840401166,
        y: -244.6469891853475
    },
    {
        id: "632d0780378b253c44934520e3f558119658820ecd44d7b871d8549e7e851323",
        name: "goldstone's theorem",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -984.4050800196285,
        y: -173.001470701931
    },
    {
        id: "da0b2e2aa280e44cbe3f2d2e5e743e90ff93baeddc7729fbce7961ba6f1c3f04",
        name: "higgs sector",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1002.8695580014213,
        y: -185.6727481404793
    },
    {
        id: "1e401c431c5c717676b533cd4898cfa89fb18aa6809e793d0c94c2c340494546",
        name: "gauge hierarchy problem",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -982.2622062107544,
        y: -212.23923315842998
    },
    {
        id: "34211919d0ebf5dc19df594a125537dc8eb026820ff2224856dbe9614f2b19fb",
        name: "vacuum expectation value",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -984.1055341475571,
        y: -246.70937040111988
    },
    {
        id: "a821bdd39911650068429fa154d5fa252856598e874b20051d87d5030c5547ca",
        name: "wave functions",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1056.4529650893032,
        y: 283.9182213733447
    },
    {
        id: "86e2c74db36890b4b742ae47d1de40ddc7835937e59f32725a982d4a94c25f3d",
        name: "quantum tunneling",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1036.5873552651492,
        y: 309.7013777041961
    },
    {
        id: "f3440de58e7c4ed32b161b22c4d394816d4618cb5ed57bf33c19df236186c83d",
        name: "quantum harmonic oscillator",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1061.8087369229522,
        y: 310.4629665325824
    },
    {
        id: "2d8906469f30208292f6f048a782e55b56fc11b4b447a42109c2ea94dea3b902",
        name: "angular momentum in quantum mechanics",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1091.8048211579041,
        y: 271.80128750995567
    },
    {
        id: "a5a2729ffa0eeacc15323a9168807c72d18d1cb375dbde899c44d6803dad2b19",
        name: "spin",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1081.7352446950288,
        y: 294.13892482403423
    },
    {
        id: "55fb2e0ecf6fab98af7297d75114980586e395397d0ad4844ae40bbc3749517e",
        name: "quantum entanglement",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1067.9798130468062,
        y: 258.70258528265975
    },
    {
        id: "7428b76a637dbe10f76275e7669f76509f64412f8d627e4182f0c244affc7ec0",
        name: "measurement in quantum mechanics",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1065.197097188512,
        y: 228.48897349967496
    },
    {
        id: "d8ecebb0394d3e632e14b076b1cd6dbc4606c9d4f38af48d6168679d7bf10478",
        name: "born approximation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -1087.7246198105443,
        y: 243.32537974354287
    },
    {
        id: "052724f73aa90cb990a0cdd0055cc7b7d8d6afabd2f8a5a2ec9609aa1b7e4e4f",
        name: "special relativity",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -273.1716511436408,
        y: 454.2443583152048
    },
    {
        id: "8e9ecd983f4baaf32f8253fe9038f492876f4b12199d8a212626b975c3b8de97",
        name: "energy-momentum relationship",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -301.11458834903567,
        y: 452.2438576943446
    },
    {
        id: "190185961bdaa16473e6a452adc7809be84790db136fd6a44f1f50bb2fb16926",
        name: "mass defect and binding energy calculation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -233.01211074456234,
        y: 445.02467169642847
    },
    {
        id: "4c53dbe6667c9ec4e4bd79497c8e0ba1b5ec3cdc221263bb113ae1cc31ed9103",
        name: "nuclear fission and fusion",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -279.36700388726376,
        y: 476.370559202162
    },
    {
        id: "82ccb7e3169447ef0e427298751bf438af24f7aaf30130a1d1fb517e131c559f",
        name: "matter-antimatter annihilation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -249.06859864581813,
        y: 468.3179185922321
    },
    {
        id: "3718c7659b82ceed2de731a40bb099851168935ae0500f8aadd8f4b537355f16",
        name: "probability density",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 334.3606956189847,
        y: -449.40214311947614
    },
    {
        id: "40ac78c3301e40987fc3b511b60799289becd927f9cce1d69d639b5870122348",
        name: "electron correlation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 373.2961536439965,
        y: -430.2786022930756
    },
    {
        id: "f8ab196e32511be11ebc9c1f8a8751646edaa9512974cb9662db31e61bc2d10e",
        name: "nuclear models",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 307.89762897581454,
        y: 412.708967467325
    },
    {
        id: "70d099ac0f069ae1fa1e8baa6f9514da476344bbb497a6ee2eaa526dee3fb3a4",
        name: "electron discovery",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 82.08405636740625,
        y: -1059.141262425822
    },
    {
        id: "a051cfe874c84461d6f2f4f6609e08248c353d0b98b32be060227f47071db1a7",
        name: "positive charge distribution",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: -25.45926475068545,
        y: -1132.4576615556257
    },
    {
        id: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        name: "atomic spherical shape",
        incoming: 0,
        outgoing: 7,
        sharedNode: false,
        x: -102.53233271883667,
        y: -1137.6942912018412
    },
    {
        id: "a7a39b765f826bd8bea2c0a72d20b4d5876410ca7b0b81d0100302c9eb759f61",
        name: "electromagnetic theory application",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 57.51610483896222,
        y: -1075.372642509122
    },
    {
        id: "f697d38f68a87c7bad4fb103e9a6cb5d9b49c7f4ed67aabd4376879c862b1a76",
        name: "model limitations",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: -40.32860410684013,
        y: -1108.4965461416273
    },
    {
        id: "200f4b4fba45aebd113d75d7eec552b78b37c86e1959d3f92cb0edbfab1c557d",
        name: "historical context",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 8.495060994839543,
        y: -1073.6506958742577
    },
    {
        id: "066b6b1fe72d021c7dcb64c23624cd253f58a5c51f8c61fcd93cc77ad661d80b",
        name: "experimental refutation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 28.652681357424274,
        y: -1090.8463949660998
    },
    {
        id: "e7db20169c17791fa57c10a0c18e55e5997981d1f3b4ad0ffbaf6ac789b5cfcc",
        name: "rutherford's gold foil experiment",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 76.27008282661834,
        y: -1091.1907832717336
    },
    {
        id: "aabc9dcc34bc0783f2a12511cc624a81932c64b72d16d9115e808e76a819a6a3",
        name: "subsequent atomic models",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 50.385056688223536,
        y: -1102.9730939135163
    },
    {
        id: "9195e073f8823327887772c64cc3736381fa174133c02c511a83c459fe380d6c",
        name: "charge equilibrium",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -99.56743255144212,
        y: -1211.2886588463396
    },
    {
        id: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        name: "atomic electromagnetism",
        incoming: 0,
        outgoing: 7,
        sharedNode: false,
        x: -98.6053965756883,
        y: -656.9174964969396
    },
    {
        id: "0b4377551b0607f335038c3a14d849162720ada22a2154b389cb105e106d8951",
        name: "corpuscles concept",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -150.48576793393315,
        y: -1165.580128033402
    },
    {
        id: "0c6382c497fc843f38b1c350f03be19248c06fc2e2071e55ff22e805fc7214a1",
        name: "spherical symmetry",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -117.32574728463592,
        y: -1187.4896454207255
    },
    {
        id: "48f369d90a9f361ae98b2ffa6684c830e9c19322755e9f2121ae01c68d390cb7",
        name: "classical electrodynamics",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -82.50960714484634,
        y: -1194.141160182353
    },
    {
        id: "e5d280830ff622af76734d79c82794e93f94b3b9dae4114d95586a20eb52397e",
        name: "atomic scale forces",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -146.36543847761376,
        y: -1190.6416795409857
    },
    {
        id: "198cf8aafb8c34b3e1bef570f435b1e2a076a36f219013a0883bac6d31f92045",
        name: "historical context of atomic theory",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -126.34544976390622,
        y: -1210.6755161018316
    },
    {
        id: "cc9fdc41c505de30611230ab3b36d4ca065a4ffb9bc837fbaad61ce443e03cb5",
        name: "coulomb's law",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -146.01686670578175,
        y: -675.6555656027907
    },
    {
        id: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        name: "angular momentum quantization",
        incoming: 0,
        outgoing: 7,
        sharedNode: false,
        x: 310.6806282457411,
        y: -706.9736091868897
    },
    {
        id: "8bb2a0f179f39077fe3d39e809495ad2964ebf8908f4482dd0c7423c8fd40bce",
        name: "electron orbital theory",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -134.5400859950034,
        y: -697.2691408566911
    },
    {
        id: "e58da1ee820e39a8d25e20f9ce5908ec18c38b2534fd6ff0b4f6225aa76f57be",
        name: "magnetic moment",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -120.67045025794461,
        y: -715.3046184993785
    },
    {
        id: "c29e532c328f25a449000f98ee7834ad6137a7bd748ccda28fdb9593c61b11db",
        name: "spin-orbit interaction",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 107.35267292454829,
        y: -705.8069011115476
    },
    {
        id: "6d3abe6e0042f80bc28be40e4f011cb60e0ac842853ce532f2ecb8f5de47c9c8",
        name: "polarizability",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -75.25052241591241,
        y: -700.0036716353453
    },
    {
        id: "399eba771ed3286bddf439b8a610aea7668887ca1202ab3c6587f56149ab05fd",
        name: "london dispersion force",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -97.05454663924455,
        y: -713.6827962451983
    },
    {
        id: "f96c2420468d0d9baa8e7550874cff817948438a9a63c1aaaea91ca0266c5e8f",
        name: "electron orbitals",
        incoming: 0,
        outgoing: 4,
        sharedNode: false,
        x: 633.0684542550534,
        y: -586.0454245966603
    },
    {
        id: "bf2f0ffe0cf042449122460508a79966b5232ee4f01c4fa90c7117fdaa557237",
        name: "magnetic quantum number",
        incoming: 1,
        outgoing: 0,
        sharedNode: true,
        x: 492.3777145798765,
        y: -681.4251780356383
    },
    {
        id: "4481335f6bb5bb806b07d6f5a01d83b5556cd5f7e43a0418b41b72bb9f6c5c54",
        name: "space quantization",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 354.87838570359963,
        y: -740.0954640215563
    },
    {
        id: "17f1c00efb9534d3c78c601dd7ad425d94275f76ecb691c82e42d35742ded15a",
        name: "zeeman effect",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 292.5495272738351,
        y: -757.3131101311517
    },
    {
        id: "b92baebdc037b3a1621b28dd8ec2e3231502324e4837b787f50f8470347cca0f",
        name: "selection rules",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 312.0524837383833,
        y: -775.2687975673698
    },
    {
        id: "9f9eb7d5ab064bf71ddb994e03026466a305d3ee19e4b2d0f228cd8e6e8c9887",
        name: "spectroscopic notation",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 328.550478204496,
        y: -759.9768176634275
    },
    {
        id: "ed31695e38393ce57ffc29a407d330fedd1f3cefd7edb2bfda23a372d4d39d29",
        name: "angular momentum operators",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 350.6453595167664,
        y: -765.8849853423947
    },
    {
        id: "8f8729897c178070740f7a637b28cbb1dae08c3a141bcaa3469e8123f6b29ef0",
        name: "electron spin",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 698.6290589892931,
        y: -616.8094740584386
    },
    {
        id: "db4c84df2ba4467345c17a4d49310defa14a12730db970dcbd4afdd3885d5904",
        name: "principal quantum number",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 682.6659052691257,
        y: -632.093311170053
    },
    {
        id: "7de5b85fe0fe15afbc28f7bece759530948fc15852e9b3682ca313942de54119",
        name: "azimuthal quantum number",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 663.0210388482428,
        y: -642.8059168682888
    },
    {
        id: "dcf0ff7d0f0c0c673e900ed711f3adc098441fdab01aca972cbe28b475489bf9",
        name: "orbital energy levels",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 694.2459976106634,
        y: -593.6305429733299
    }
];

const links: LinkShape[] = [
    {
        source: "root",
        target: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        crossLink: false
    },
    {
        source: "root",
        target: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        crossLink: false
    },
    {
        source: "root",
        target: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        crossLink: false
    },
    {
        source: "root",
        target: "67f99acad2a0aad4d7ea81a7e75a19682bebfc0c6af6a8becb2baa4418af9375",
        crossLink: false
    },
    {
        source: "root",
        target: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        crossLink: false
    },
    {
        source: "root",
        target: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        crossLink: false
    },
    {
        source: "root",
        target: "8df6e34d666029da7abecf291d7e0757e5aaca2499ade40cc8b78ebdfbad9f20",
        crossLink: false
    },
    {
        source: "root",
        target: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        crossLink: false
    },
    {
        source: "root",
        target: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        crossLink: false
    },
    {
        source: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        target: "4d5863a209b93206130ccdd65d2e7596b2e22c28a43aaadcee6f072c0aaea698",
        crossLink: false
    },
    {
        source: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        target: "4533caf52c04912791442101ce903ebb9b70cddb96803a67a52bffa2d064f288",
        crossLink: false
    },
    {
        source: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        target: "df165792a7b7bfc7d6d38419ef5401c00167c39147fe9c3c04618e6e019ae03f",
        crossLink: false
    },
    {
        source: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        target: "4928967b2516db34aad8b4d45fe22846e6a2a32845d1bf816a46a91ca499dd31",
        crossLink: false
    },
    {
        source: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        target: "fdd4a16124ba7007c6d8fc455090ba44a3c96fa13fe889f9a2251cf7601a2221",
        crossLink: false
    },
    {
        source: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        target: "7d4c88bdf086cce23d3f38ade6d7f147b1d9a0e80c8c1e1a1b95de684c1f88a6",
        crossLink: false
    },
    {
        source: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        target: "0b8f8e93ec0f82cf81f7b8328b07bd5d20451673c6928c154070d6779d4b9916",
        crossLink: false
    },
    {
        source: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        target: "4533caf52c04912791442101ce903ebb9b70cddb96803a67a52bffa2d064f288",
        crossLink: true
    },
    {
        source: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        target: "7d4c88bdf086cce23d3f38ade6d7f147b1d9a0e80c8c1e1a1b95de684c1f88a6",
        crossLink: true
    },
    {
        source: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        target: "df165792a7b7bfc7d6d38419ef5401c00167c39147fe9c3c04618e6e019ae03f",
        crossLink: true
    },
    {
        source: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        target: "4928967b2516db34aad8b4d45fe22846e6a2a32845d1bf816a46a91ca499dd31",
        crossLink: true
    },
    {
        source: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        target: "fdd4a16124ba7007c6d8fc455090ba44a3c96fa13fe889f9a2251cf7601a2221",
        crossLink: true
    },
    {
        source: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        target: "eacae1f5de5f7420a8341ae3c8798e3ec72d0d2020d559157f1cbe6021217a59",
        crossLink: false
    },
    {
        source: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        target: "5cf30cac52eef6a6ddc1c5eb469798e68ab0cb3f06a95e690e135a5783583ead",
        crossLink: false
    },
    {
        source: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        target: "885efa51207a4f29ef2211e0700aaf4565598be2f2ee8fecc23b5bdbf02f5f66",
        crossLink: false
    },
    {
        source: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        target: "18dfae7a37d8900c2241dcb7d0a4763a31e88789e480a2c85882b6e4309c1d60",
        crossLink: false
    },
    {
        source: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        target: "67f99acad2a0aad4d7ea81a7e75a19682bebfc0c6af6a8becb2baa4418af9375",
        crossLink: true
    },
    {
        source: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        target: "a5e6d3b5ac7aef8534969630f4c258fd59fb83e9ca51a4000e2415a38a0827ae",
        crossLink: false
    },
    {
        source: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        target: "14de6f536dce905c2c23b5978c492315bf1c5235ded655474bc3a7f8d62c2f94",
        crossLink: false
    },
    {
        source: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        target: "ad6323f6c51736f34596da65160187d7dae8b4bb1ac8f84811b4b4f6695aeb99",
        crossLink: false
    },
    {
        source: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        target: "df165792a7b7bfc7d6d38419ef5401c00167c39147fe9c3c04618e6e019ae03f",
        crossLink: true
    },
    {
        source: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        target: "1a468cfc79f9baab840abb0c6c17a2c3447d7d1ff281c576f773593c56cbd775",
        crossLink: false
    },
    {
        source: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        target: "e085d00f06ec5c4662890a0ee7d28d8857cc18455e5a1be58bd705de009d1ae3",
        crossLink: false
    },
    {
        source: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        target: "75b7d34487eb9b33d4a0505145b81b8787f11218e2f26cd4610a2b0eab54f1c1",
        crossLink: false
    },
    {
        source: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        target: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        crossLink: false
    },
    {
        source: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        target: "a2d3ba6ba53ad147160de12104460f096f8f7c26b4d9ceb238ce3e24f884dcf0",
        crossLink: false
    },
    {
        source: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        target: "18dfae7a37d8900c2241dcb7d0a4763a31e88789e480a2c85882b6e4309c1d60",
        crossLink: true
    },
    {
        source: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        target: "f0bcb2b1fe17a631d993db12a0c57da6c031f5d4d37d37d7524b4acd027fbc0e",
        crossLink: false
    },
    {
        source: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        target: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        crossLink: false
    },
    {
        source: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        target: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        crossLink: true
    },
    {
        source: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        target: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        crossLink: false
    },
    {
        source: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        target: "a5e6d3b5ac7aef8534969630f4c258fd59fb83e9ca51a4000e2415a38a0827ae",
        crossLink: true
    },
    {
        source: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        target: "b51953ba94db22e725586b89075e5ce282b5cd7c3147903b9101c2eab8bc277f",
        crossLink: false
    },
    {
        source: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        target: "c603cd5ba3b12a1fd15abbe27a82d2d4de8f9cfd11eee0deeb2342a16c219f6a",
        crossLink: false
    },
    {
        source: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        target: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        crossLink: false
    },
    {
        source: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        target: "d6a8c66847ee12ef781a44e6f7a0d2ee43112567c4576861a744f4c340e31a00",
        crossLink: false
    },
    {
        source: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        target: "3ce2786ec9da2bc57da2c2d19a62689e2eedcd289273e832e48ff63701284797",
        crossLink: false
    },
    {
        source: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        target: "7f564c9e057e24ad5d673db45a508dd38bd1f197b27078400932e9f3ec1b6494",
        crossLink: false
    },
    {
        source: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        target: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        crossLink: false
    },
    {
        source: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        target: "4b65f8679e5f332276cba3892cce411b1a5c677e15fe338a6af82791b260a3e7",
        crossLink: false
    },
    {
        source: "3f1f46c2188c6a4060ae207a85a9045169821258a043dc81a13fdf4e411bd471",
        target: "edf9e42621d911c833701df5c031bcc7a2f9b057b952f35f9761f39842102571",
        crossLink: false
    },
    {
        source: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        target: "b51953ba94db22e725586b89075e5ce282b5cd7c3147903b9101c2eab8bc277f",
        crossLink: true
    },
    {
        source: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        target: "75cb0d27c3feaf72cb4038ada5e1a02304ce33da642ffbf1edfa3b5fdce7b387",
        crossLink: false
    },
    {
        source: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        target: "e83db4fcc72d5ff5360a887cea01911d91f7f91e9dd2792c923a87a4a21e48e4",
        crossLink: false
    },
    {
        source: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        target: "44ab5bedc2fe10d0f9f5c11d98677da4c53488f06405be2d39d564d4846de803",
        crossLink: false
    },
    {
        source: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        target: "0ab4efc89ced12907cf9063bcc32ef2e3e8b2930e3025dd974478fcd1563810f",
        crossLink: false
    },
    {
        source: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        target: "8a3c6e71c0566ad244967ee646c2aa3eb7abab84b2c475b4dc071de378b365de",
        crossLink: false
    },
    {
        source: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        target: "d80b652f3afb2bbf825763e02b6261bb53b426318cc688f9499e69ef01cf9636",
        crossLink: false
    },
    {
        source: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        target: "034a86f9924b4b8a7089b6b5b4ecda4d2228fa6c3d0def61f372a8ab1d847538",
        crossLink: false
    },
    {
        source: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        target: "5120c1126c9595cc1374cd6a6880ca6d4c9bf6a7f5a34e80f9659131d534c2f8",
        crossLink: false
    },
    {
        source: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        target: "ef27b6944f86d136fa030d753925667bfa61fc2e3011cfb2be24d732d284225b",
        crossLink: false
    },
    {
        source: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        target: "8df6e34d666029da7abecf291d7e0757e5aaca2499ade40cc8b78ebdfbad9f20",
        crossLink: true
    },
    {
        source: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        target: "d4e3fc7b0477747da28f05c27af9f1ab8e70cd60f729a2813f410fd39eb466ac",
        crossLink: false
    },
    {
        source: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        target: "75cb0d27c3feaf72cb4038ada5e1a02304ce33da642ffbf1edfa3b5fdce7b387",
        crossLink: true
    },
    {
        source: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        target: "396cd6b2f2fc625edc6c20c78eb6d83aaf3c00e10c6f71198aad17081095e7aa",
        crossLink: false
    },
    {
        source: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        target: "b51953ba94db22e725586b89075e5ce282b5cd7c3147903b9101c2eab8bc277f",
        crossLink: true
    },
    {
        source: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        target: "556c2d6d9fb24c5c7feba58a17ff541d28b55a9d4fb9fa7efc6c51ba88f818b6",
        crossLink: false
    },
    {
        source: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        target: "4b65f8679e5f332276cba3892cce411b1a5c677e15fe338a6af82791b260a3e7",
        crossLink: true
    },
    {
        source: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        target: "354d14688f3629ed46337d3fc68fbc62ec966b42c39853be26d5185b6744df7d",
        crossLink: false
    },
    {
        source: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        target: "5120c1126c9595cc1374cd6a6880ca6d4c9bf6a7f5a34e80f9659131d534c2f8",
        crossLink: true
    },
    {
        source: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        target: "3ce2786ec9da2bc57da2c2d19a62689e2eedcd289273e832e48ff63701284797",
        crossLink: true
    },
    {
        source: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        target: "213a36fe69f7915f67dabbc8ffeadae3099ff13e6a9f87ff1fd4981c7327f853",
        crossLink: false
    },
    {
        source: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        target: "d3aab3fe84ff852b5f02412849c6216ed3fcc141deb0b15c3da9086c1c2b1e57",
        crossLink: false
    },
    {
        source: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        target: "44ab5bedc2fe10d0f9f5c11d98677da4c53488f06405be2d39d564d4846de803",
        crossLink: true
    },
    {
        source: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        target: "2ba2a3f0324b946e39167b214c47c1853c49262b6538ade5d3ad0421ab82b9ff",
        crossLink: false
    },
    {
        source: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        target: "191ebe045597722a68b36e21d1fa529af443bc7c63ef966a3ece7f87e01eaef5",
        crossLink: false
    },
    {
        source: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        target: "dc7624899a7eb51abaa20654e1cbd0b60570aa7e826dedd121ab5eb42e7a4d69",
        crossLink: false
    },
    {
        source: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        target: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        crossLink: false
    },
    {
        source: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        target: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        crossLink: false
    },
    {
        source: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        target: "40a9219d8ba46c68e99b2132f9238ba55c196555ed4b236810e5730a801e2058",
        crossLink: false
    },
    {
        source: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        target: "6b4f25aad57c8bef5b5368e922a43f8895b6a201212cb4eb5b2be418b9c8022a",
        crossLink: false
    },
    {
        source: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        target: "545e970b972ecaf8c85af30466060895d0faf65a1a2d4a075e596036d29afa81",
        crossLink: false
    },
    {
        source: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        target: "ab0f4d116ea2909deaa370848f51aa4407d448679dbaea7bff93ad6b50a8187d",
        crossLink: false
    },
    {
        source: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        target: "7d81e495cb5e05d0f6d772d5f920d893e5fb27a05f48694b29f47421137fc547",
        crossLink: false
    },
    {
        source: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        target: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        crossLink: false
    },
    {
        source: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        target: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        crossLink: false
    },
    {
        source: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        target: "f645b64b1c76051d7b1e085404ebaa0f51f8d5a97b0cbcd40b500276b63a8d7e",
        crossLink: false
    },
    {
        source: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        target: "9666ea5a26e08e9fb3b50d81b1a423476d9a85dfbc672bec4bc3d1c7f49b4feb",
        crossLink: false
    },
    {
        source: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        target: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        crossLink: true
    },
    {
        source: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        target: "4ade80d30cabdebb50d01e8dcb4acc7a83d2924fc46eff269eddf4d5c539687b",
        crossLink: false
    },
    {
        source: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        target: "88518f67c8af4b9ff4994378da8079ed10d497494385843c11ba3853543ae8e0",
        crossLink: false
    },
    {
        source: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        target: "cfac6c96e764cb86536da4c1e19a0730d18ae7881faac95bcad2de96cc108f6a",
        crossLink: false
    },
    {
        source: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        target: "11f30c3bb24b914635382485bc6246c1b75339e4db4568bad5a7f45a3400a024",
        crossLink: false
    },
    {
        source: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        target: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        crossLink: false
    },
    {
        source: "30b0ba33c3e98b4e07b634d97ed67f03330b2be60c50c098f686885ad2a46cef",
        target: "57a24269a0cfc47dc13ae3957e702d630475ae660abc91ab45fcf0dc3d8016f4",
        crossLink: false
    },
    {
        source: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        target: "5f96034634faf297b3b33860234f606547bf14b80eae67b8ff11426053f1d259",
        crossLink: false
    },
    {
        source: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        target: "10ca26d7ac45153210f262a6df327f0fd313d1d0c184c62ef22067b659bc9495",
        crossLink: false
    },
    {
        source: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        target: "02c545db43902bab8cbc906ecc9f605bc6db98cea2b3ab9044c0bbddec982412",
        crossLink: false
    },
    {
        source: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        target: "6b4f25aad57c8bef5b5368e922a43f8895b6a201212cb4eb5b2be418b9c8022a",
        crossLink: true
    },
    {
        source: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        target: "545e970b972ecaf8c85af30466060895d0faf65a1a2d4a075e596036d29afa81",
        crossLink: true
    },
    {
        source: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        target: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        crossLink: false
    },
    {
        source: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        target: "30623d5d9dc797e1e10859ea4227d37da204922cee6c90e09a45874388e7f8d6",
        crossLink: false
    },
    {
        source: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        target: "40a9219d8ba46c68e99b2132f9238ba55c196555ed4b236810e5730a801e2058",
        crossLink: true
    },
    {
        source: "149a807f82e22b796942efa1010063f4a278cf078ff56ef1d3fc6c156037cef9",
        target: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        crossLink: false
    },
    {
        source: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        target: "c43ad040e53060977b21082e25ef61736d5fdd2da82225c317f5dddde33d07b4",
        crossLink: false
    },
    {
        source: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        target: "455526d525c67a0153f5e46d9ed1361b6aea9ee20d68a551d5c8d3ff3c9d4dd8",
        crossLink: false
    },
    {
        source: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        target: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        crossLink: false
    },
    {
        source: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        target: "3ff455b816096ef658c7d6973d035a637c28cfe5e7f5425ebaced9b66723ead2",
        crossLink: false
    },
    {
        source: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        target: "d4da07488499e2f26369cfee8ad23d6b956fffbf0fedce788ec46feb4b8a33b1",
        crossLink: false
    },
    {
        source: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        target: "40a9219d8ba46c68e99b2132f9238ba55c196555ed4b236810e5730a801e2058",
        crossLink: true
    },
    {
        source: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        target: "dca1c9cdbaa713fd2f08495fd047e4ab0d942ca40389ad5a77a13ed0c1dad142",
        crossLink: false
    },
    {
        source: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        target: "934059dab9730e2d27f5ac75ca76f9468357c9db3d53fda719f382e4b5da03d5",
        crossLink: false
    },
    {
        source: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        target: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        crossLink: false
    },
    {
        source: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        target: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        crossLink: false
    },
    {
        source: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        target: "2846f521e0e7ee0daf4ab8e9d21545fb5ceebbc7e06fec6c047f2166a0e08c91",
        crossLink: false
    },
    {
        source: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        target: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        crossLink: false
    },
    {
        source: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        target: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        crossLink: false
    },
    {
        source: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        target: "ab0f4d116ea2909deaa370848f51aa4407d448679dbaea7bff93ad6b50a8187d",
        crossLink: true
    },
    {
        source: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        target: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        crossLink: false
    },
    {
        source: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        target: "d8b8d2087c7fd965a0d424f62ca51f5cd9a971019047aaeb966bf073d7114fc4",
        crossLink: false
    },
    {
        source: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        target: "44ab5bedc2fe10d0f9f5c11d98677da4c53488f06405be2d39d564d4846de803",
        crossLink: true
    },
    {
        source: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        target: "c43ad040e53060977b21082e25ef61736d5fdd2da82225c317f5dddde33d07b4",
        crossLink: true
    },
    {
        source: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        target: "ad61b1ea3265539258cf69a71b07ab3248b7f9cd0df23d63ae2f9e5669293147",
        crossLink: false
    },
    {
        source: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        target: "7d81e495cb5e05d0f6d772d5f920d893e5fb27a05f48694b29f47421137fc547",
        crossLink: true
    },
    {
        source: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        target: "5ce59a5aada46336ab04e0213d82d0c2605238926c4a0cb29b1f4a2f4840c32d",
        crossLink: false
    },
    {
        source: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        target: "ecd5ef12102130a5e0cf52ea9b944f32c1ecfb01ed5e23092dcdb4390c7bc465",
        crossLink: false
    },
    {
        source: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        target: "b8d1234053067bd8e54225fc1649c29204c63ae8fcbeffcf1770d61b0de92dd6",
        crossLink: false
    },
    {
        source: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        target: "6b4f25aad57c8bef5b5368e922a43f8895b6a201212cb4eb5b2be418b9c8022a",
        crossLink: true
    },
    {
        source: "af5cff22040840a51d0fd5e70d2db1da7cd586d8082d45a0ab611ea787d981bf",
        target: "545e970b972ecaf8c85af30466060895d0faf65a1a2d4a075e596036d29afa81",
        crossLink: true
    },
    {
        source: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        target: "5f96034634faf297b3b33860234f606547bf14b80eae67b8ff11426053f1d259",
        crossLink: true
    },
    {
        source: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        target: "10ca26d7ac45153210f262a6df327f0fd313d1d0c184c62ef22067b659bc9495",
        crossLink: true
    },
    {
        source: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        target: "02c545db43902bab8cbc906ecc9f605bc6db98cea2b3ab9044c0bbddec982412",
        crossLink: true
    },
    {
        source: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        target: "a0569b6bfb1f6aaf0be66e17715e7af83823d3fc7babc5fac833bc0f8950f9bc",
        crossLink: false
    },
    {
        source: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        target: "6b4f25aad57c8bef5b5368e922a43f8895b6a201212cb4eb5b2be418b9c8022a",
        crossLink: true
    },
    {
        source: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        target: "545e970b972ecaf8c85af30466060895d0faf65a1a2d4a075e596036d29afa81",
        crossLink: true
    },
    {
        source: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        target: "47fe8d84360fede9fc1c8cfdfacebeab1a2e540767c39027cf75cab6cc958a3b",
        crossLink: false
    },
    {
        source: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        target: "dd4ab205dd1d84500f1a08b5c6bf416eba28211e64ac93702355a2d1f6dcfb5d",
        crossLink: false
    },
    {
        source: "7f9eea12c944643bd53406bf529de7c228a88819fde36747154e11f1500377dd",
        target: "43813df8475ae43beb53a3550a3bcd3471a96820636c34b388c6490e6d8cd3d3",
        crossLink: false
    },
    {
        source: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        target: "4ade80d30cabdebb50d01e8dcb4acc7a83d2924fc46eff269eddf4d5c539687b",
        crossLink: true
    },
    {
        source: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        target: "a51879246e6ef15eda522252edb26b67a4a9f1dc5c2a0351c91cf8fea5c16c7c",
        crossLink: false
    },
    {
        source: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        target: "6b4f25aad57c8bef5b5368e922a43f8895b6a201212cb4eb5b2be418b9c8022a",
        crossLink: true
    },
    {
        source: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        target: "5ce59a5aada46336ab04e0213d82d0c2605238926c4a0cb29b1f4a2f4840c32d",
        crossLink: true
    },
    {
        source: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        target: "07c46a07bbe5c7116ee9ad3ca465af35dc30c9b63a893037e108fc4fe5f43390",
        crossLink: false
    },
    {
        source: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        target: "5f96034634faf297b3b33860234f606547bf14b80eae67b8ff11426053f1d259",
        crossLink: true
    },
    {
        source: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        target: "4b201c98dae48eb7d57de66e6d94b9d869b127451fe628e64ae35dfd77aa158c",
        crossLink: false
    },
    {
        source: "8cedc013f3aee3c18b405fdf1c24a88093766c94e057523b4f11f4013ee02d4d",
        target: "bb6d075769e444828cc5598141be715556c9181d9a77ac7ceda2fd28d2c918ee",
        crossLink: false
    },
    {
        source: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        target: "02112ca3d6bd5f12e93012a1e637e81979d5e369382cd5fa42b3fd4f44e88978",
        crossLink: false
    },
    {
        source: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        target: "47fe8d84360fede9fc1c8cfdfacebeab1a2e540767c39027cf75cab6cc958a3b",
        crossLink: true
    },
    {
        source: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        target: "46cb7e1bea3dac3a02f30b09b2c34ab51a4858023581dfcdc5f098e214fbfec3",
        crossLink: false
    },
    {
        source: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        target: "02c545db43902bab8cbc906ecc9f605bc6db98cea2b3ab9044c0bbddec982412",
        crossLink: true
    },
    {
        source: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        target: "717650485cbde2cba3e83202806da1d4f923606e6bd01438bba5e1b0361b475e",
        crossLink: false
    },
    {
        source: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        target: "9dcc7ce5b51fc6e358c6cc342b6c086ae06d17dbb12d1b7e24c0db4823834450",
        crossLink: false
    },
    {
        source: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        target: "23debf5aa8f826c95bf9e7ec22583422cfcd23015b286a6bd5038423e686298c",
        crossLink: false
    },
    {
        source: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        target: "9a0aa0a755653fecdb10c6e7dafd4323a89f358ac05e2af5613fa223583e6649",
        crossLink: false
    },
    {
        source: "1030611a647b1eeac4e02182eb5483925e2a55d86a073ce6b4088738dcb2a50e",
        target: "b6a65b4aa4398b4f3d801b12dbc52f19030f7a89e37bef7a1abc0004366d2c8b",
        crossLink: false
    },
    {
        source: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        target: "4648ff475220bed896ca4d6c1ba019279e0c6819982479655924a1e721db357b",
        crossLink: false
    },
    {
        source: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        target: "a51879246e6ef15eda522252edb26b67a4a9f1dc5c2a0351c91cf8fea5c16c7c",
        crossLink: true
    },
    {
        source: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        target: "5ce59a5aada46336ab04e0213d82d0c2605238926c4a0cb29b1f4a2f4840c32d",
        crossLink: true
    },
    {
        source: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        target: "b6f147a484f45e3eb89ce3f37a9ec48ffa0e5c15bb88592d047025723b08ddfa",
        crossLink: false
    },
    {
        source: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        target: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        crossLink: false
    },
    {
        source: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        target: "2922a4678695ee7b35e355cb607224a0fd64df61fcde942f5d1c769bcaf0af95",
        crossLink: false
    },
    {
        source: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        target: "6bd3d59827401f736dc310af3e5e87cde7833a189faf37282aab9c61bd1d673d",
        crossLink: false
    },
    {
        source: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        target: "ee1f7432d15373637ee6b49986eece6ebf012a71085037ee94bc2be9315d8fd1",
        crossLink: false
    },
    {
        source: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        target: "dcc965e10f8462347078590aab80510875d9253b621eef95de074740a0cd5cd7",
        crossLink: false
    },
    {
        source: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        target: "d8b8d2087c7fd965a0d424f62ca51f5cd9a971019047aaeb966bf073d7114fc4",
        crossLink: true
    },
    {
        source: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        target: "57628aa3e40d8036859fddeab2f76127c9e084e8a72e63fde7df40aec5e3c77c",
        crossLink: false
    },
    {
        source: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        target: "c51d9134a5fad6bca56cfa60df9cb145b8f709530d6440feda8d1c98e3df0ad6",
        crossLink: false
    },
    {
        source: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        target: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        crossLink: false
    },
    {
        source: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        target: "69982ea944e13fd9d744a813721de66084bb8a4bbd9e027a2bd59305bcf57aa4",
        crossLink: false
    },
    {
        source: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        target: "3527cd794aa308ab3a1997f2ac518b6bbea247871f65922d39f90ae2edb61a28",
        crossLink: false
    },
    {
        source: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        target: "6b90c840c7702e13a618055a0eac35b77ec0629bfad2b36afc86b83eb6bc7a81",
        crossLink: false
    },
    {
        source: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        target: "3222387764c190962791f90920addaf8ff8025c8fd86440c78398b0e926724fc",
        crossLink: false
    },
    {
        source: "bc1c5cddc55a4f5a3ed3a4ed4b6ea14af90f8bf5e0a212b41ab53b3b10a17514",
        target: "3bc1e06c94b089f2ea4a1181019acc83272e4f39de4169d82675488d7a684669",
        crossLink: false
    },
    {
        source: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        target: "2846f521e0e7ee0daf4ab8e9d21545fb5ceebbc7e06fec6c047f2166a0e08c91",
        crossLink: true
    },
    {
        source: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        target: "c328735c3f246a0b30cdd4df285da7a4943ca45551920dc983ba57bd8d62ec01",
        crossLink: false
    },
    {
        source: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        target: "2cbc3dbb39a5e80fcd43a894a0d4c0a29354ec73b8773cac0d53a064c84c74be",
        crossLink: false
    },
    {
        source: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        target: "76f36857aef087066016908ddb8041ad283ce31a5a5cc922ca06896ab904614a",
        crossLink: false
    },
    {
        source: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        target: "bb6e2bbd7246cc8fcf978174a005234a93a6962a5897d264a7127b837c2fcb8f",
        crossLink: false
    },
    {
        source: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        target: "e57cca814602fc5b12f129981099b0d35b0ba69abe2321b71668ec61fa0e3938",
        crossLink: false
    },
    {
        source: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        target: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        crossLink: false
    },
    {
        source: "c87df370f425ab9119b0d3b876954afc5cbe1d3d24b0eaee3d9eb5c6102fe343",
        target: "d3aab3fe84ff852b5f02412849c6216ed3fcc141deb0b15c3da9086c1c2b1e57",
        crossLink: true
    },
    {
        source: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        target: "57628aa3e40d8036859fddeab2f76127c9e084e8a72e63fde7df40aec5e3c77c",
        crossLink: true
    },
    {
        source: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        target: "907b7390780c0c45f8c1a1824c17669787105b8935532edf7fde09343bb24466",
        crossLink: false
    },
    {
        source: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        target: "d6a8c66847ee12ef781a44e6f7a0d2ee43112567c4576861a744f4c340e31a00",
        crossLink: true
    },
    {
        source: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        target: "0551a15f7ba63af74eee39f176d50c5e184bfbe3e7b6cc21cada9a59bfa75b2d",
        crossLink: false
    },
    {
        source: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        target: "992ab1efb79f84064ccded71515cb91f2b0febf9607935a4ea5819c89ccae2ef",
        crossLink: false
    },
    {
        source: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        target: "a32a83e1967cb48a92b33a4e0e77f03e623581809bd54cdd5c6ffe493c0a5bd7",
        crossLink: false
    },
    {
        source: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        target: "5f6a28720854da6e5c677acc4d8dea31728d43dc4724887933edf80df634d856",
        crossLink: false
    },
    {
        source: "d3352a8a1195519f698c726f0d835333f623e337d6fd7dddc78aa2b2fb5a2eed",
        target: "bcdbbc55409ecbd9efc3b17ac7e1087926fceb216d1610b169ad03c3a316d752",
        crossLink: false
    },
    {
        source: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        target: "c51d9134a5fad6bca56cfa60df9cb145b8f709530d6440feda8d1c98e3df0ad6",
        crossLink: true
    },
    {
        source: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        target: "02568cb188ff89a930ef117047867dfccc0bfe8c54f2b8e7d5a5bccc447abb9d",
        crossLink: false
    },
    {
        source: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        target: "57628aa3e40d8036859fddeab2f76127c9e084e8a72e63fde7df40aec5e3c77c",
        crossLink: true
    },
    {
        source: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        target: "c5299818085546245a99e4be0f1651af033651be36ca0bf7631181763d146f27",
        crossLink: false
    },
    {
        source: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        target: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        crossLink: false
    },
    {
        source: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        target: "a73bda7f1dc3e58ce8fb389a189dc7c0962119d786620bfe591de500d3f535dd",
        crossLink: false
    },
    {
        source: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        target: "191ebe045597722a68b36e21d1fa529af443bc7c63ef966a3ece7f87e01eaef5",
        crossLink: true
    },
    {
        source: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        target: "5120c1126c9595cc1374cd6a6880ca6d4c9bf6a7f5a34e80f9659131d534c2f8",
        crossLink: true
    },
    {
        source: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        target: "53a09f33f54b18b6b6bb7508383f0faea4e59e5aa20b76cad82b5ca905f76233",
        crossLink: false
    },
    {
        source: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        target: "de613869df049f5f6cf39b3ea0f739175ee94447051aef82f9879f64d690b412",
        crossLink: false
    },
    {
        source: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        target: "dc0d56622e5b669ebfab116b04efc64321fb7876f7fbdedbd5f3bed7be3a4b64",
        crossLink: false
    },
    {
        source: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        target: "7bbc651ca4c9d1b84acf7ec32a5fa2ed02ec42e87405ac2ea96af6deaaa8132e",
        crossLink: false
    },
    {
        source: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        target: "4ade80d30cabdebb50d01e8dcb4acc7a83d2924fc46eff269eddf4d5c539687b",
        crossLink: true
    },
    {
        source: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        target: "11f30c3bb24b914635382485bc6246c1b75339e4db4568bad5a7f45a3400a024",
        crossLink: true
    },
    {
        source: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        target: "7c081a0e94676622a84be12a94b453d483e34b6c7bd8e89198f34f72ae8988d6",
        crossLink: false
    },
    {
        source: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        target: "a09d0ca6c7ce0771b68804fb50d00065a8e3e7b56937cd0ca4b028908bad3a44",
        crossLink: false
    },
    {
        source: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        target: "5a9585f75354ece839bc843bbfeacc86ac8b2465968f22aaf4f8a59c1dad0ff0",
        crossLink: false
    },
    {
        source: "9446bb391db0b95647df388e53de499813981474086b33294544ffc980a6cd8d",
        target: "8837cf36aa1dab6069b43d75bce702879753157213b40522c25948ddf95e345a",
        crossLink: false
    },
    {
        source: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        target: "8df6e34d666029da7abecf291d7e0757e5aaca2499ade40cc8b78ebdfbad9f20",
        crossLink: true
    },
    {
        source: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        target: "771e49167da55cc5d7c31a0586fddd78947e5887a7bdadc07244c85ae8747469",
        crossLink: false
    },
    {
        source: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        target: "d3aab3fe84ff852b5f02412849c6216ed3fcc141deb0b15c3da9086c1c2b1e57",
        crossLink: true
    },
    {
        source: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        target: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        crossLink: false
    },
    {
        source: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        target: "3ce2786ec9da2bc57da2c2d19a62689e2eedcd289273e832e48ff63701284797",
        crossLink: true
    },
    {
        source: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        target: "2846f521e0e7ee0daf4ab8e9d21545fb5ceebbc7e06fec6c047f2166a0e08c91",
        crossLink: true
    },
    {
        source: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        target: "b51953ba94db22e725586b89075e5ce282b5cd7c3147903b9101c2eab8bc277f",
        crossLink: true
    },
    {
        source: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        target: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        crossLink: true
    },
    {
        source: "d3528894926c47d50fbccb279081ab6936bdd0a887b5be25524bb2de942ae1d4",
        target: "3e796b60a86ba3e6c15c3d1fe214f889f4865abb917783233271c488afbb42fe",
        crossLink: true
    },
    {
        source: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        target: "50b2676afbe30c833f43fedf384f115302474c88365501ad94ba93aec48777c6",
        crossLink: false
    },
    {
        source: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        target: "e83db4fcc72d5ff5360a887cea01911d91f7f91e9dd2792c923a87a4a21e48e4",
        crossLink: true
    },
    {
        source: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        target: "6c7db0edc706ecec97dcb6f8a9439e25f71e9c519694aa068ed658ce7cd3a119",
        crossLink: false
    },
    {
        source: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        target: "d3aab3fe84ff852b5f02412849c6216ed3fcc141deb0b15c3da9086c1c2b1e57",
        crossLink: true
    },
    {
        source: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        target: "c4b69a07697de6f07a8887cb214e26889ea11aac193f5f52da103b980949c994",
        crossLink: false
    },
    {
        source: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        target: "632d0780378b253c44934520e3f558119658820ecd44d7b871d8549e7e851323",
        crossLink: false
    },
    {
        source: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        target: "da0b2e2aa280e44cbe3f2d2e5e743e90ff93baeddc7729fbce7961ba6f1c3f04",
        crossLink: false
    },
    {
        source: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        target: "1e401c431c5c717676b533cd4898cfa89fb18aa6809e793d0c94c2c340494546",
        crossLink: false
    },
    {
        source: "3737685edfb9e30bdf14527a7ed5447f8731d0fd38aad1a0c45a8e8b8857ef37",
        target: "34211919d0ebf5dc19df594a125537dc8eb026820ff2224856dbe9614f2b19fb",
        crossLink: false
    },
    {
        source: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        target: "a821bdd39911650068429fa154d5fa252856598e874b20051d87d5030c5547ca",
        crossLink: false
    },
    {
        source: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        target: "86e2c74db36890b4b742ae47d1de40ddc7835937e59f32725a982d4a94c25f3d",
        crossLink: false
    },
    {
        source: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        target: "f3440de58e7c4ed32b161b22c4d394816d4618cb5ed57bf33c19df236186c83d",
        crossLink: false
    },
    {
        source: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        target: "2d8906469f30208292f6f048a782e55b56fc11b4b447a42109c2ea94dea3b902",
        crossLink: false
    },
    {
        source: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        target: "a5a2729ffa0eeacc15323a9168807c72d18d1cb375dbde899c44d6803dad2b19",
        crossLink: false
    },
    {
        source: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        target: "191ebe045597722a68b36e21d1fa529af443bc7c63ef966a3ece7f87e01eaef5",
        crossLink: true
    },
    {
        source: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        target: "55fb2e0ecf6fab98af7297d75114980586e395397d0ad4844ae40bbc3749517e",
        crossLink: false
    },
    {
        source: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        target: "7428b76a637dbe10f76275e7669f76509f64412f8d627e4182f0c244affc7ec0",
        crossLink: false
    },
    {
        source: "2a8aa603d51514f9a37819b04758bfb0a3cb54412825a31aef3ca6f4545f01c1",
        target: "d8ecebb0394d3e632e14b076b1cd6dbc4606c9d4f38af48d6168679d7bf10478",
        crossLink: false
    },
    {
        source: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        target: "052724f73aa90cb990a0cdd0055cc7b7d8d6afabd2f8a5a2ec9609aa1b7e4e4f",
        crossLink: false
    },
    {
        source: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        target: "8e9ecd983f4baaf32f8253fe9038f492876f4b12199d8a212626b975c3b8de97",
        crossLink: false
    },
    {
        source: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        target: "ee1f7432d15373637ee6b49986eece6ebf012a71085037ee94bc2be9315d8fd1",
        crossLink: true
    },
    {
        source: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        target: "190185961bdaa16473e6a452adc7809be84790db136fd6a44f1f50bb2fb16926",
        crossLink: false
    },
    {
        source: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        target: "4c53dbe6667c9ec4e4bd79497c8e0ba1b5ec3cdc221263bb113ae1cc31ed9103",
        crossLink: false
    },
    {
        source: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        target: "82ccb7e3169447ef0e427298751bf438af24f7aaf30130a1d1fb517e131c559f",
        crossLink: false
    },
    {
        source: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        target: "c51d9134a5fad6bca56cfa60df9cb145b8f709530d6440feda8d1c98e3df0ad6",
        crossLink: true
    },
    {
        source: "bc5c19ddf9311f1f7b6860bbffacdb5169d7f3fff0243581c85d7e27af5c2d40",
        target: "b7aca58988160b88a47f56d7316a90471d75a56d86da120b6e943545725b05bf",
        crossLink: true
    },
    {
        source: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        target: "f82275d4eab36c739069a8c2d59ef61f671109174e3f650970928dcf55f93fc5",
        crossLink: true
    },
    {
        source: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        target: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        crossLink: true
    },
    {
        source: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        target: "3718c7659b82ceed2de731a40bb099851168935ae0500f8aadd8f4b537355f16",
        crossLink: false
    },
    {
        source: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        target: "67f99acad2a0aad4d7ea81a7e75a19682bebfc0c6af6a8becb2baa4418af9375",
        crossLink: true
    },
    {
        source: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        target: "ad6323f6c51736f34596da65160187d7dae8b4bb1ac8f84811b4b4f6695aeb99",
        crossLink: true
    },
    {
        source: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        target: "df165792a7b7bfc7d6d38419ef5401c00167c39147fe9c3c04618e6e019ae03f",
        crossLink: true
    },
    {
        source: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        target: "1a468cfc79f9baab840abb0c6c17a2c3447d7d1ff281c576f773593c56cbd775",
        crossLink: true
    },
    {
        source: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        target: "a5e6d3b5ac7aef8534969630f4c258fd59fb83e9ca51a4000e2415a38a0827ae",
        crossLink: true
    },
    {
        source: "f0d24fe44fcae0eae65dd46563f39f4c76b424f844a0941e15c2ff9ca285fb19",
        target: "40ac78c3301e40987fc3b511b60799289becd927f9cce1d69d639b5870122348",
        crossLink: false
    },
    {
        source: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        target: "7ddca558aa34f4855f6a0605797c83bf05c18f59e2d0f2af2edc55983c208808",
        crossLink: true
    },
    {
        source: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        target: "40a9219d8ba46c68e99b2132f9238ba55c196555ed4b236810e5730a801e2058",
        crossLink: true
    },
    {
        source: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        target: "ab0f4d116ea2909deaa370848f51aa4407d448679dbaea7bff93ad6b50a8187d",
        crossLink: true
    },
    {
        source: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        target: "f8ab196e32511be11ebc9c1f8a8751646edaa9512974cb9662db31e61bc2d10e",
        crossLink: false
    },
    {
        source: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        target: "2a7bb844d51b2d66a3ae7aed6848c1361d72d035fb79d115d0cb42e57793cd07",
        crossLink: true
    },
    {
        source: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        target: "f645b64b1c76051d7b1e085404ebaa0f51f8d5a97b0cbcd40b500276b63a8d7e",
        crossLink: true
    },
    {
        source: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        target: "d40ed1101bb6879e8105c589184dc508c4d330a663cf0c9660278c5e9cfe8d67",
        crossLink: true
    },
    {
        source: "753a6b5dd1fafd75698365e15bc73180538d6da68490f6f13efaa293656543e0",
        target: "5ce59a5aada46336ab04e0213d82d0c2605238926c4a0cb29b1f4a2f4840c32d",
        crossLink: true
    },
    {
        source: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        target: "70d099ac0f069ae1fa1e8baa6f9514da476344bbb497a6ee2eaa526dee3fb3a4",
        crossLink: false
    },
    {
        source: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        target: "a051cfe874c84461d6f2f4f6609e08248c353d0b98b32be060227f47071db1a7",
        crossLink: false
    },
    {
        source: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        target: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        crossLink: false
    },
    {
        source: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        target: "a7a39b765f826bd8bea2c0a72d20b4d5876410ca7b0b81d0100302c9eb759f61",
        crossLink: false
    },
    {
        source: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        target: "f697d38f68a87c7bad4fb103e9a6cb5d9b49c7f4ed67aabd4376879c862b1a76",
        crossLink: false
    },
    {
        source: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        target: "200f4b4fba45aebd113d75d7eec552b78b37c86e1959d3f92cb0edbfab1c557d",
        crossLink: false
    },
    {
        source: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        target: "066b6b1fe72d021c7dcb64c23624cd253f58a5c51f8c61fcd93cc77ad661d80b",
        crossLink: false
    },
    {
        source: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        target: "e7db20169c17791fa57c10a0c18e55e5997981d1f3b4ad0ffbaf6ac789b5cfcc",
        crossLink: false
    },
    {
        source: "35d043755600b4abb850a519a1a67ecfe8770cfb217f84b0da9968cb66e2694d",
        target: "aabc9dcc34bc0783f2a12511cc624a81932c64b72d16d9115e808e76a819a6a3",
        crossLink: false
    },
    {
        source: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        target: "a051cfe874c84461d6f2f4f6609e08248c353d0b98b32be060227f47071db1a7",
        crossLink: true
    },
    {
        source: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        target: "9195e073f8823327887772c64cc3736381fa174133c02c511a83c459fe380d6c",
        crossLink: false
    },
    {
        source: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        target: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        crossLink: false
    },
    {
        source: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        target: "0b4377551b0607f335038c3a14d849162720ada22a2154b389cb105e106d8951",
        crossLink: false
    },
    {
        source: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        target: "0c6382c497fc843f38b1c350f03be19248c06fc2e2071e55ff22e805fc7214a1",
        crossLink: false
    },
    {
        source: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        target: "48f369d90a9f361ae98b2ffa6684c830e9c19322755e9f2121ae01c68d390cb7",
        crossLink: false
    },
    {
        source: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        target: "e5d280830ff622af76734d79c82794e93f94b3b9dae4114d95586a20eb52397e",
        crossLink: false
    },
    {
        source: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        target: "f697d38f68a87c7bad4fb103e9a6cb5d9b49c7f4ed67aabd4376879c862b1a76",
        crossLink: true
    },
    {
        source: "8bf88427c24dd57e2c48ecc00bf8a31bea70580d4dee420415534e9163bff5f8",
        target: "198cf8aafb8c34b3e1bef570f435b1e2a076a36f219013a0883bac6d31f92045",
        crossLink: false
    },
    {
        source: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        target: "5e7d9cc5ff4d56ba4e6e216d2844611f47d4ec5e58a51d5a347d00bf3a3f09d3",
        crossLink: true
    },
    {
        source: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        target: "cc9fdc41c505de30611230ab3b36d4ca065a4ffb9bc837fbaad61ce443e03cb5",
        crossLink: false
    },
    {
        source: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        target: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        crossLink: false
    },
    {
        source: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        target: "8bb2a0f179f39077fe3d39e809495ad2964ebf8908f4482dd0c7423c8fd40bce",
        crossLink: false
    },
    {
        source: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        target: "e58da1ee820e39a8d25e20f9ce5908ec18c38b2534fd6ff0b4f6225aa76f57be",
        crossLink: false
    },
    {
        source: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        target: "c29e532c328f25a449000f98ee7834ad6137a7bd748ccda28fdb9593c61b11db",
        crossLink: false
    },
    {
        source: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        target: "6d3abe6e0042f80bc28be40e4f011cb60e0ac842853ce532f2ecb8f5de47c9c8",
        crossLink: false
    },
    {
        source: "eec0b8952be964191f1c7f7dc35651ddb9ce6701318f540451cc8ca15fc97946",
        target: "399eba771ed3286bddf439b8a610aea7668887ca1202ab3c6587f56149ab05fd",
        crossLink: false
    },
    {
        source: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        target: "a5e6d3b5ac7aef8534969630f4c258fd59fb83e9ca51a4000e2415a38a0827ae",
        crossLink: true
    },
    {
        source: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        target: "f96c2420468d0d9baa8e7550874cff817948438a9a63c1aaaea91ca0266c5e8f",
        crossLink: false
    },
    {
        source: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        target: "c29e532c328f25a449000f98ee7834ad6137a7bd748ccda28fdb9593c61b11db",
        crossLink: true
    },
    {
        source: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        target: "bf2f0ffe0cf042449122460508a79966b5232ee4f01c4fa90c7117fdaa557237",
        crossLink: false
    },
    {
        source: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        target: "4481335f6bb5bb806b07d6f5a01d83b5556cd5f7e43a0418b41b72bb9f6c5c54",
        crossLink: false
    },
    {
        source: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        target: "17f1c00efb9534d3c78c601dd7ad425d94275f76ecb691c82e42d35742ded15a",
        crossLink: false
    },
    {
        source: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        target: "b92baebdc037b3a1621b28dd8ec2e3231502324e4837b787f50f8470347cca0f",
        crossLink: false
    },
    {
        source: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        target: "9f9eb7d5ab064bf71ddb994e03026466a305d3ee19e4b2d0f228cd8e6e8c9887",
        crossLink: false
    },
    {
        source: "e169c9cafb85722a726e8cd749fb88a551ccb0d1b205d125d96572c338440bbd",
        target: "ed31695e38393ce57ffc29a407d330fedd1f3cefd7edb2bfda23a372d4d39d29",
        crossLink: false
    },
    {
        source: "f96c2420468d0d9baa8e7550874cff817948438a9a63c1aaaea91ca0266c5e8f",
        target: "8f8729897c178070740f7a637b28cbb1dae08c3a141bcaa3469e8123f6b29ef0",
        crossLink: false
    },
    {
        source: "f96c2420468d0d9baa8e7550874cff817948438a9a63c1aaaea91ca0266c5e8f",
        target: "bf2f0ffe0cf042449122460508a79966b5232ee4f01c4fa90c7117fdaa557237",
        crossLink: true
    },
    {
        source: "f96c2420468d0d9baa8e7550874cff817948438a9a63c1aaaea91ca0266c5e8f",
        target: "db4c84df2ba4467345c17a4d49310defa14a12730db970dcbd4afdd3885d5904",
        crossLink: false
    },
    {
        source: "f96c2420468d0d9baa8e7550874cff817948438a9a63c1aaaea91ca0266c5e8f",
        target: "7de5b85fe0fe15afbc28f7bece759530948fc15852e9b3682ca313942de54119",
        crossLink: false
    },
    {
        source: "f96c2420468d0d9baa8e7550874cff817948438a9a63c1aaaea91ca0266c5e8f",
        target: "dc0d56622e5b669ebfab116b04efc64321fb7876f7fbdedbd5f3bed7be3a4b64",
        crossLink: true
    },
    {
        source: "f96c2420468d0d9baa8e7550874cff817948438a9a63c1aaaea91ca0266c5e8f",
        target: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        crossLink: true
    },
    {
        source: "f96c2420468d0d9baa8e7550874cff817948438a9a63c1aaaea91ca0266c5e8f",
        target: "dcf0ff7d0f0c0c673e900ed711f3adc098441fdab01aca972cbe28b475489bf9",
        crossLink: false
    }
];

export { nodes, links }