import ImageWFb from "@/components/ImageWFb";
import ImageGrid from "../../components/ImageGrid";
import DotsAnimation from "./DotsAnimation";
import WebSockTestClient from "./WebSockTest";
import PageTitle from "../cmaps/pageTitle";

export default async function TestPage() {
    const images = [
        {
            "src": "https://imgs.search.brave.com/xQKGchrJ0LjjyaI20oZ0IaMWwp6u9pxwzgqY5Teezko/rs:fit:500:0:0:0/g:ce/aHR0cHM6Ly91cGxv/YWQud2lraW1lZGlh/Lm9yZy93aWtpcGVk/aWEvY29tbW9ucy90/aHVtYi8xLzEwL0J1/bmRlc2FyY2hpdl9C/aWxkXzEwMUktNjQ2/LTUxODgtMTclMkNf/Rmx1Z3pldWdlX0p1/bmtlcnNfSnVfODcu/anBnLzUxMnB4LUJ1/bmRlc2FyY2hpdl9C/aWxkXzEwMUktNjQ2/LTUxODgtMTclMkNf/Rmx1Z3pldWdlX0p1/bmtlcnNfSnVfODcu/anBn",
            "alt": "Bundesarchiv_Bild_101I-646-5188-17,_Flugzeuge_Junkers_Ju_87.jpg",
            "original": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Bundesarchiv_Bild_101I-646-5188-17%2C_Flugzeuge_Junkers_Ju_87.jpg/512px-Bundesarchiv_Bild_101I-646-5188-17%2C_Flugzeuge_Junkers_Ju_87.jpg",
        },
        {
            "src": "https://imgs.search.brave.com/PBcIpLeLD-Ode3BZ-tX98GxsdFcn96ojFg82gulunkE/rs:fit:500:0:0:0/g:ce/aHR0cHM6Ly91cGxv/YWQud2lraW1lZGlh/Lm9yZy93aWtpcGVk/aWEvY29tbW9ucy90/aHVtYi82LzZjL01h/dGlsZGFfdGFua3Nf/b25fdGhlX21vdmVf/b3V0c2lkZV90aGVf/cGVyaW1ldGVyX29m/X1RvYnJ1ayUyQ19M/aWJ5YSUyQ18xOF9O/b3ZlbWJlcl8xOTQx/Ll9FNjYwMC5qcGcv/NTEycHgtTWF0aWxk/YV90YW5rc19vbl90/aGVfbW92ZV9vdXRz/aWRlX3RoZV9wZXJp/bWV0ZXJfb2ZfVG9i/cnVrJTJDX0xpYnlh/JTJDXzE4X05vdmVt/YmVyXzE5NDEuX0U2/NjAwLmpwZw",
            "alt": "Matilda_tanks_on_the_move_outside_the_perimeter_of_Tobruk,_Libya,_18_November_1941._E6600.jpg",
            "original": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Matilda_tanks_on_the_move_outside_the_perimeter_of_Tobruk%2C_Libya%2C_18_November_1941._E6600.jpg/512px-Matilda_tanks_on_the_move_outside_the_perimeter_of_Tobruk%2C_Libya%2C_18_November_1941._E6600.jpg",
        },
        {
            "src": "https://imgs.search.brave.com/5kIR4rQjX_93cvAYueoInMRXM-4EbHAFqDj42ZBhIjI/rs:fit:500:0:0:0/g:ce/aHR0cHM6Ly91cGxv/YWQud2lraW1lZGlh/Lm9yZy93aWtpcGVk/aWEvY29tbW9ucy90/aHVtYi9lL2UwL05h/Z2FzYWtpYm9tYi5q/cGcvNTEycHgtTmFn/YXNha2lib21iLmpw/Zw",
            "alt": "in the",
            "original": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Nagasakibomb.jpg/512px-Nagasakibomb.jpg",
        },
        {
            "src": "https://imgs.search.brave.com/09WHJI_SjzZjiLKdMqd07LS3_LGHRBQ2ryvIGWFhrFs/rs:fit:500:0:0:0/g:ce/aHR0cHM6Ly91cGxv/YWQud2lraW1lZGlh/Lm9yZy93aWtpcGVk/aWEvY29tbW9ucy90/aHVtYi9hL2FlL0J1/bmRlc2FyY2hpdl9C/aWxkXzE4My1SNzY2/MTklMkNfUnVzc2xh/bmQlMkNfS2Vzc2Vs/c2NobGFjaHRfU3Rh/bGluZ3JhZC5qcGcv/NTEycHgtQnVuZGVz/YXJjaGl2X0JpbGRf/MTgzLVI3NjYxOSUy/Q19SdXNzbGFuZCUy/Q19LZXNzZWxzY2hs/YWNodF9TdGFsaW5n/cmFkLmpwZw",
            "alt": "Bundesarchiv_Bild_183-R76619,_Russland,_Kesselschlacht_Stalingrad.jpg",
            "original": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Bundesarchiv_Bild_183-R76619%2C_Russland%2C_Kesselschlacht_Stalingrad.jpg/512px-Bundesarchiv_Bild_183-R76619%2C_Russland%2C_Kesselschlacht_Stalingrad.jpg",
        },
        {
            "src": "https://imgs.search.brave.com/C5v8drMp379zAWzb4xN6ogMXAOWAaa5xLew9gX4b1mY/rs:fit:500:0:0:0/g:ce/aHR0cHM6Ly91cGxv/YWQud2lraW1lZGlh/Lm9yZy93aWtpcGVk/aWEvY29tbW9ucy90/aHVtYi9iL2IxL1Jh/aXNpbmdfYV9mbGFn/X292ZXJfdGhlX1Jl/aWNoc3RhZ18tX1Jl/c3RvcmF0aW9uLmpw/Zy81MTJweC1SYWlz/aW5nX2FfZmxhZ19v/dmVyX3RoZV9SZWlj/aHN0YWdfLV9SZXN0/b3JhdGlvbi5qcGc",
            "alt": "Raising_a_flag_over_the_Reichstag_-_Restoration.jpg",
            "original": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Raising_a_flag_over_the_Reichstag_-_Restoration.jpg/512px-Raising_a_flag_over_the_Reichstag_-_Restoration.jpg",
        }
    ]
    const goodImage = "https://imgs.search.brave.com/jMDHLEzOKBVbwQ7-d4wBSobNay75CY4fiZkxDsHYBkA/rs:fit:32:32:1:0/g:ce/aHR0cDovL2Zhdmlj/b25zLnNlYXJjaC5i/cmF2ZS5jb20vaWNv/bnMvNzJmYzgxOWRk/Y2FhNWI2MzQzMjQ4/MWVhZDZhNGY3ZjY0/MDgxZTM3YWU5MzYz/NGU2MzM3Y2Y2YTYz/M2IyM2Y0NC93d3cu/YnJpdGFubmljYS5j/b20v";
    const badImage = "https://imgs.search.brave.com/img";
    return <>
        {/* <ImageGrid images={images} options={{spacing: 5, containerWidth: 700, idealElementHeight: 200}} />
        <ImageWFb className="w-16 h-16" alt="some image" src={goodImage} />
        <TestClient/> */}
        <PageTitle title="Knowledge Pods"/>
        <WebSockTestClient/>
    </>
}