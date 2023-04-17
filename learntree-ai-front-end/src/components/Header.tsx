import logo from "../assets/logo.png";

export default function Header() {
	return (
		<div id="header-area" className="h-14 shadow-lg flex justify-center mb-4">
			<img src={logo} className="w-[12rem] h-fit" />
		</div>
	);
}