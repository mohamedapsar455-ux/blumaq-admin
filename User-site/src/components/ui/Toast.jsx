import { Icon } from '@/components/icons/Icons';
import useUiStore from '@/stores/uiStore';

export default function Toast() {
  const toast = useUiStore((s) => s.toast);

  if (!toast) return null;

  return (
    <div className="toast show">
      <Icon name="check" className="s" />
      <span>{toast.msg}</span>
      {toast.action && <span dangerouslySetInnerHTML={{ __html: toast.action }} />}
    </div>
  );
}
