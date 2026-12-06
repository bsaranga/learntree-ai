import logo from "../assets/learntree-logo.png";

type Props = {
  width?: number;
};

export function LearnTreeLogo({ width = 320 }: Props) {
  return (
    <img
      src={logo}
      alt="LearnTree"
      width={width}
      draggable={false}
    />
  );
}
