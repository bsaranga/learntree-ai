import Draggable from "../UtilComponents/Draggable";

export default function Experiments() {

    return (
        <div>
            <Draggable initialPos={{ x: 250, y: 150 }}>
                <div>hello world</div>
            </Draggable>
        </div>
    )
}