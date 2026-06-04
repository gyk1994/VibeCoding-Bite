import { createPortal } from 'react-dom';

interface Props {
  restaurantName: string;
  onAccept: () => void;
  onDismiss: () => void;
}

const MESSAGES = [
  (name: string) =>
    `你已经换了好几次了！说明你根本就知道自己想吃什么！<br/>别再纠结了，就决定是<em>${name}</em>了！`,
  (name: string) =>
    `选择困难症晚期确诊！你在等什么？直接去吃<em>${name}</em>就好了，笨蛋！`,
  (name: string) =>
    `都换这么多次还没决定？其实你早就看上<em>${name}</em>了对不对？！`,
];

export default function TsundereModal({ restaurantName, onAccept, onDismiss }: Props) {
  const msgFn = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
  const msg = msgFn(restaurantName);

  const modal = (
    <div className="modal-backdrop" onClick={onDismiss}>
      <div className="tsundere-sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-handle" />
        <span className="tsundere-emoji">😤</span>
        <div className="tsundere-title">够了，别换了！</div>
        <p
          className="tsundere-message"
          dangerouslySetInnerHTML={{ __html: msg }}
        />
        <div className="result-actions">
          <button className="btn-secondary" onClick={onDismiss}>哼，我不</button>
          <button className="btn-primary" onClick={onAccept}>好吧……就这个</button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
