import LatticeLoader from "@/components/LatticeLoader";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070709]">
      <LatticeLoader
        label="Loading"
        pattern="orbit"
        grid={3}
        shape="round"
        color="#e4e4e7"
        cellSize={6}
        gap={3}
        fontSize={13}
        showTimer={false}
      />
    </div>
  );
}
