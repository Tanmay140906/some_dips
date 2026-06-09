export default function Loader({ fullPage }) {
  return <div className={fullPage ? "page-center" : "loader"}>Loading...</div>;
}
