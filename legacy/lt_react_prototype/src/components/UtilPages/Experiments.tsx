import Draggable from "../UtilComponents/Draggable";

export default function Experiments() {

    return (
        <>
            <div className="relative">
                <div className="__parent border-2 border-red-500 w-[500px] h-[500px] m-10">
                    <Draggable initialPos={{ x: 600, y: 100 }} parentName="__parent" relativeParent={true}>
                        <div className="w-14 h-14 bg-red-200"></div>
                    </Draggable>
                </div>
            </div>
        </>
    )
}