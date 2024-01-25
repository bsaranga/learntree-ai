import LtGlyph from "../UtilComponents/LtGlyph";
import Prompter from "../UtilComponents/Prompter";

export default function PromptInputDesign() {
    return (
    <>
        <div className="h-screen flex flex-col justify-center items-center gap-6">
            <div className="bg-white shadow-md w-[850px] pl-7 py-4 rounded-md flex items-center gap-6">
                <LtGlyph scale={0.45} color="rgb(200,200,200)"/>
                <p style={{ lineHeight: 1.5 }} className="mr-10">LearnTree is all about exploring knowledge with the use of <strong>concept maps</strong>. Concept maps in LearnTree will show you the many related topics of interest and their relationships in a very interactive fashion. You can choose one concept map from below to explore.</p>
            </div>
            <div className="bg-white shadow-md w-[850px] pl-7 py-4 rounded-md flex items-center gap-6">
                <LtGlyph scale={0.45} color="rgb(200,200,200)"/>
                <div className="flex flex-col">
                    <p style={{ lineHeight: 1.5 }} className="mr-10 w-[742px]">You may want to explore...</p>
                    <div>X in the context of Y</div>
                    <div>X in the context of Y</div>
                    <div>X in the context of Y</div>
                    <div>X in the context of Y</div>
                </div>
            </div>
            <Prompter/>        
        </div>
    </>)
}