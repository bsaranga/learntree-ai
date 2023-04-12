import logo from "../assets/logo.png";

export default function Header() {
	return (
		<div className="shadow-lg mb-10 flex justify-center">
			<img src={logo} className="w-[12rem]" />
		</div>
	);
}