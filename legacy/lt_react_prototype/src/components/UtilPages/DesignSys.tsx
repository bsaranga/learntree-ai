import { ArrowPathIcon } from "@heroicons/react/24/outline";
import Buttton from "../UtilComponents/Button";
import ColorPalette from "../UtilComponents/ColorPalette";
import Indent from "../UtilComponents/Indent";
import Typeframe from "../UtilComponents/TypeFrame";
import Spinner from "../UtilComponents/Spinner";
import Toast from "../UtilComponents/Toast";
import { useEffect, useRef, useState } from "react";
import { Input } from "../UtilComponents/Input";
import ContextMenu from "../UtilComponents/ContextMenu";
import DescriptionCard from "../UtilComponents/DescriptionCard";
import Draggable from "../UtilComponents/Draggable";
import MathExp from "../UtilComponents/MathExp";

export default function DesignSystem() {
	document.title = "Design System";

	const [busyState, setBusyState] = useState(false);
	const draggableContainer = useRef<HTMLDivElement | null>(null);
	const [draggableContainerBoundary, setDraggableContainerBoundary] = useState<DOMRect | undefined>(draggableContainer.current?.getBoundingClientRect());

	useEffect(() => {
		setDraggableContainerBoundary(draggableContainer.current?.getBoundingClientRect());
	}, [])

	function inputOnChange(text: string) {
		console.log(text);
	}

	return (
		<div className="p-4 mb-2">
			<h1 className="big-title">Design System</h1>
			<div className="border-l-2 ml-2 mt-2 flex flex-col gap-6">
				<div className="ml-8">
					<div className="small-title">Typography</div>
					<Typeframe className="big-title" />
					<Typeframe className="big-subtitle" />
					<Typeframe className="medium-title" />
					<Typeframe className="medium-subtitle" />
					<Typeframe className="small-title" />
					<Typeframe className="small-subtitle" />
					<Typeframe />
					<Typeframe className="font-medium" />
					<Typeframe className="text-lg" />
					<Typeframe className="text-xl" />
					<Typeframe className="text-2xl" />
				</div>
				<div className="ml-8">
					<div className="small-title mb-3">Colors</div>
					<ColorPalette
						paletteName="Romantic Warm"
						palette={[
							{ colorName: "Coral Pink", colorHex: "E99886" },
							{ colorName: "Bittersweet", colorHex: "F26466" },
							{ colorName: "Folly", colorHex: "F1485F" },
							{ colorName: "Amaranth", colorHex: "B41756" },
							{ colorName: "Violet", colorHex: "511A42" },
						]}
					/>
					<Indent>
						<ColorPalette
							height="thin"
							paletteName="Coral Pink Shades"
							palette={[
								{
									colorName: "Coral Pink -2",
									colorHex: "FFE0DA",
								},
								{
									colorName: "Coral Pink -1",
									colorHex: "FFC5B8",
								},
								{ colorName: "Coral Pink", colorHex: "E99886" },
								{
									colorName: "Coral Pink +1",
									colorHex: "C0634F",
								},
								{
									colorName: "Coral Pink +2",
									colorHex: "933623",
								},
							]}
						/>
						<ColorPalette
							height="thin"
							paletteName="Bittersweet Shades"
							palette={[
								{
									colorName: "Bittersweet -2",
									colorHex: "FEB8B9",
								},
								{
									colorName: "Bittersweet -1",
									colorHex: "FD8D90",
								},
								{
									colorName: "Bittersweet",
									colorHex: "F26466",
								},
								{
									colorName: "Bittersweet +1",
									colorHex: "D53E42",
								},
								{
									colorName: "Bittersweet +2",
									colorHex: "B11E22",
								},
							]}
						/>
						<ColorPalette
							height="thin"
							paletteName="Folly Shades"
							palette={[
								{ colorName: "Folly -2", colorHex: "FA97A4" },
								{ colorName: "Folly -1", colorHex: "F66B7E" },
								{ colorName: "Folly", colorHex: "F1485F" },
								{ colorName: "Folly +1", colorHex: "E1203B" },
								{ colorName: "Folly +2", colorHex: "B10C23" },
							]}
						/>
					</Indent>
					<ColorPalette
						paletteName="Faded Warmth"
						palette={[
							{ colorName: "YInMn Blue", colorHex: "355070" },
							{ colorName: "Chinese Violet", colorHex: "6D597A" },
							{ colorName: "China rose", colorHex: "B56576" },
							{ colorName: "Light coral", colorHex: "E56B6F" },
							{ colorName: "Buff", colorHex: "EAAC8B" },
						]}
					/>
					<ColorPalette
						paletteName="Tangerine Shades"
						palette={[
							{ colorName: "Fawn", colorHex: "F7B267" },
							{
								colorName: "Atomic tangerine",
								colorHex: "F79D65",
							},
							{ colorName: "Coral", colorHex: "F4845F" },
							{ colorName: "Bittersweet", colorHex: "F27059" },
							{
								colorName: "Bittersweet Drk",
								colorHex: "F25C54",
							},
						]}
					/>
				</div>
				<div className="ml-8">
					<div className="mb-2 text-2xl">Buttons</div>
					<div className="flex gap-4">
						<Buttton onClick={(event) => console.log(event)}>
							Primary Button
						</Buttton>
						<Buttton
							onClick={(event) => console.log(event)}
							type="secondary"
						>
							Secondary Button
						</Buttton>
						<Buttton
							onClick={(event) => console.log(event)}
							type="text"
						>
							Text Button
						</Buttton>
					</div>
					<Indent>
						<div className="font-medium mt-4 mb-2">
							Disabled State
						</div>
						<div className="flex gap-4">
							<Buttton
								onClick={(event) => console.log(event)}
								disabled={true}
							>
								Primary Button
							</Buttton>
							<Buttton
								onClick={(event) => console.log(event)}
								disabled={true}
								type="secondary"
							>
								Secondary Button
							</Buttton>
							<Buttton
								onClick={(event) => console.log(event)}
								disabled={true}
								type="text"
							>
								Text Button
							</Buttton>
						</div>
					</Indent>
					<Indent>
						<div className="font-medium mt-4 mb-2">With Icons</div>
						<div className="flex gap-4">
							<Buttton
								onClick={(event) => console.log(event)}
								icon={<ArrowPathIcon />}
							>
								Primary Button
							</Buttton>
							<Buttton
								onClick={(event) => console.log(event)}
								icon={<ArrowPathIcon />}
								type="secondary"
							>
								Secondary Button
							</Buttton>
							<Buttton
								onClick={(event) => console.log(event)}
								icon={<ArrowPathIcon />}
								type="text"
							>
								Text Button
							</Buttton>
						</div>
					</Indent>
					<Indent>
						<Indent>
							<div className="font-medium mt-4 mb-2">
								With Icons Disabled
							</div>
							<div className="flex gap-4">
								<Buttton
									disabled={true}
									onClick={(event) => console.log(event)}
									icon={<ArrowPathIcon />}
								>
									Primary Button
								</Buttton>
								<Buttton
									disabled={true}
									onClick={(event) => console.log(event)}
									icon={<ArrowPathIcon />}
									type="secondary"
								>
									Secondary Button
								</Buttton>
								<Buttton
									disabled={true}
									onClick={(event) => console.log(event)}
									icon={<ArrowPathIcon />}
									type="text"
								>
									Text Button
								</Buttton>
							</div>
						</Indent>
					</Indent>
					<Indent>
						<div className="font-medium mt-4 mb-2">Icon Only</div>
						<div className="flex gap-4">
							<Buttton
								onClick={(event) => console.log(event)}
								icon={<ArrowPathIcon />}
							/>
							<Buttton
								onClick={(event) => console.log(event)}
								icon={<ArrowPathIcon />}
								type="secondary"
							/>
							<Buttton
								onClick={(event) => console.log(event)}
								icon={<ArrowPathIcon />}
								type="text"
							/>
						</div>
					</Indent>
					<Indent>
						<div className="font-medium mt-4 mb-2">Asynchronous Buttons</div>
						<div className="flex gap-4">
							<Buttton busy={busyState} busyText="Validating..." onClick={() => {
								setBusyState(true);
								const to = setTimeout(() => {
									setBusyState(false);
									clearTimeout(to);
								}, 1500);
							}} icon={<ArrowPathIcon />}>Async Operation</Buttton>
						</div>
					</Indent>
				</div>
				<div className="ml-8">
					<div className="mb-2 text-2xl">Spinners</div>
					<div className="flex gap-4 items-center">
						<Spinner size='small'/>
						<Spinner size='medium'/>
						<Spinner size='large'/>
					</div>
				</div>
				<div className="ml-8">
					<div className="mb-2 text-2xl">Toasts</div>
					<div className="flex flex-col gap-4">
						<Toast visible={true} type="info">
							<p>It looks like <strong>Bee harvesting</strong> isn't really related to <strong>Theoretical Physics</strong></p>
							<p>Here are some suggested fields: <strong>Agriculture</strong>, <strong>Apiculture</strong>, <strong>Entomology</strong>.</p>
						</Toast>
						<Toast visible={true} type="warning">
							<p>Sorry. The <strong>topic/field</strong> combination you entered </p>
							<p>goes against our community standards.</p>
						</Toast>
						<Toast visible={true} type="success" text="Operation completed successfully."/>
						<Toast visible={true} type="error" text="An unexpected error occurred, please try again."/>
					</div>
				</div>
				<div className="ml-8">
					<div className="mb-2 text-2xl">Input Fields</div>
					<div className="mt-4 mb-8 flex gap-4">
						<Input onChange={inputOnChange} placeholder="This is a default sized input"/>
						<Input size="large" onChange={inputOnChange} placeholder="Large version"/>
					</div>
				</div>
				<div className="ml-8">
					<div className="mb-2 text-2xl">Context Menus</div>
					<div className="mt-4 mb-8 flex gap-4">
						<ContextMenu
							show={true}
							toggleDisplayState={() => console.log('toggling display state')}
							entries={[
								{ displayName: 'Explain', callback: () => console.log('generating explanation') },
								{ displayName: 'Generate', callback: () => console.log('genning something') },
								{ displayName: 'Add Node', callback: () => console.log('adding node') },
								{ displayName: 'Delete', type: 'warning', callback: () => console.log('deleting node') }
							]} />
					</div>
				</div>
				<div className="ml-8">
					<div className="mb-2 text-2xl">Description Cards</div>
					<div ref={draggableContainer} className="___container mt-4 mb-8 flex gap-4 border-2 w-[50%] h-72">
						<Draggable parentName="___container" initialPos={{ 
							x: draggableContainerBoundary?.x ?? 0, 
							y: draggableContainerBoundary?.y ?? 0 }}>
							<DescriptionCard source="momentum effects + a  very long title" target="mass and velocity + a very long long title" toggleVisibility={() => console.log('closing...')} description="Momentum is the product of mass and velocity; greater mass at a given velocity results in greater momentum." />
						</Draggable>
					</div>
				</div>
				<MathExp index={1} expression={"n = \\frac{c}{v}"}/>
			</div>
		</div>
	);
}
