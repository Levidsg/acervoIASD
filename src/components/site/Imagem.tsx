import Image, { type ImageProps } from "next/image";

/** next/image que serve SVGs locais (dados de exemplo) sem otimização. */
export function Imagem(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  const semOtimizar = props.unoptimized || src.endsWith(".svg") || src.includes("ytimg.com") || src.includes("vimeocdn");
  // eslint-disable-next-line jsx-a11y/alt-text
  return <Image {...props} unoptimized={semOtimizar} />;
}
