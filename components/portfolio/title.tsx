import { useLocation } from './route';
export function Title({
  index,
  label,
  children,
}: {
  index: string;
  label: string;
  children: string;
}) {
  const { en } = useLocation();
  return (
    <div className="title-row">
      <h2 className="display">
        {children}
        <em>.</em>
      </h2>
      <span className="subtitle">
        {index}
        {!en && (
          <>
            <i />
            {label}
          </>
        )}
      </span>
    </div>
  );
}
