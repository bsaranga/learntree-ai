import { LinkShape, NodeShape } from "../../types/GraphTypes";

const nodes: NodeShape[] = [
    {
        id: "root",
        incoming: 0,
        outgoing: 8,
        sharedNode: false,
        x: -0.22754346847974552,
        y: -0.09346046939174671
    },
    {
        id: "57b863a793e9d8b84dcb865e50bbba475baa5b11753cf9790bdc96e295ff48c4",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 39.527115524809865,
        y: 23.763899301144082
    },
    {
        id: "66e78b39ec9578175b7c1a0effce8c712777b0835517a856c1ab5d2b7f3d9494",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -11.140189179647733,
        y: -45.16943482891859
    },
    {
        id: "1d98919fdc407dcb68b959649805de1955ae550fc980a43324d64f0a4f1a1bc7",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -23.74597172711916,
        y: 39.98014912012107
    },
    {
        id: "67f99acad2a0aad4d7ea81a7e75a19682bebfc0c6af6a8becb2baa4418af9375",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 24.157934789545276,
        y: -39.65584680223881
    },
    {
        id: "f1a0d8999daa92e329a6ad6d24615fde0efcfe62f76f41f92bae4e1c4f269293",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -40.19774617237762,
        y: -24.25201869572652
    },
    {
        id: "5623bb2154a51a11dbac2cfc54a9d44d49c3e1af28e946ffad0ea59b999f5d21",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 11.64341977760159,
        y: 44.957965267812895
    },
    {
        id: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: 45.158761935385954,
        y: -10.80199395101667
    },
    {
        id: "c51d9134a5fad6bca56cfa60df9cb145b8f709530d6440feda8d1c98e3df0ad6",
        incoming: 0,
        outgoing: 0,
        sharedNode: false,
        x: -45.17825346919124,
        y: 11.269747007801872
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
        target: "5623bb2154a51a11dbac2cfc54a9d44d49c3e1af28e946ffad0ea59b999f5d21",
        crossLink: false
    },
    {
        source: "root",
        target: "a825bd38006a963ac18536bb5fdbb83621de5ab9df278aeb9dce4adac1691b89",
        crossLink: false
    },
    {
        source: "root",
        target: "c51d9134a5fad6bca56cfa60df9cb145b8f709530d6440feda8d1c98e3df0ad6",
        crossLink: false
    }
]

export { nodes, links }