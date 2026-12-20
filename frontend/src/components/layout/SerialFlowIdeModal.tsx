import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, ExternalLink, Smartphone, X } from 'lucide-react';
import QRCode from 'qrcode';
import { useCurrentLocale } from '../../i18n/useLocalizedNavigate';
import {
  BOARD_FQBN_BY_KIND,
  SERIALFLOW_REPO,
  buildIdeLandingUrl,
  buildIdeOpenUrl,
  buildPlayStoreUrl,
  isAndroidDevice,
  sanitizeSketchName,
  trackSimulatorEvent,
} from '../../lib/serialflowConfig';
import './SerialFlowIdeModal.css';

export interface SerialFlowIdeModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardKind?: string | null;
  exampleId?: string | null;
  sketchName?: string | null;
  sketchCode?: string | null;
  source?: string;
}

export const SerialFlowIdeModal: React.FC<SerialFlowIdeModalProps> = ({
  isOpen,
  onClose,
  boardKind,
  exampleId,
  sketchName,
  sketchCode,
  source = 'toolbar',
}) => {
  const locale = useCurrentLocale();
  const isZh = locale.toLowerCase().startsWith('zh');
  const [qrSvg, setQrSvg] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const fqbn = (boardKind && BOARD_FQBN_BY_KIND[boardKind]) || 'arduino:avr:uno';
  const cleanName = sanitizeSketchName(sketchName || exampleId || 'ArduinoSketch');

  const deepLinkUrl = useMemo(
    () =>
      buildIdeOpenUrl({
        boardKind,
        exampleId,
        sketchName: cleanName,
        locale,
      }),
    [boardKind, exampleId, cleanName, locale],
  );

  const ideLandingUrl = useMemo(
    () => buildIdeLandingUrl(locale, `qr_modal_${source}`),
    [locale, source],
  );
  const playStoreUrl = useMemo(
    () => buildPlayStoreUrl(`qr_modal_${source}`, fqbn),
    [source, fqbn],
  );

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    QRCode.toString(deepLinkUrl, {
      type: 'svg',
      margin: 1,
      width: 160,
      errorCorrectionLevel: 'M',
      color: { dark: '#111218', light: '#ffffff' },
    })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {
        if (active) setQrSvg('');
      });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, deepLinkUrl, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(deepLinkUrl);
      setCopied(true);
      trackSimulatorEvent('sim_ide_link_copied', { source, fqbn });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const handleDownloadIno = () => {
    if (!sketchCode) return;
    const blob = new Blob([sketchCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cleanName}.ino`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    trackSimulatorEvent('sim_ino_downloaded', { source, fqbn });
  };

  return createPortal(
    <div className="sf-ide-overlay" onClick={onClose}>
      <div
        className="sf-ide-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sf-ide-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sf-ide-modal__head">
          <div>
            <div className="sf-ide-modal__kicker">
              <span className="sf-ide-modal__dot" aria-hidden="true" />
              <span>{isZh ? 'SERIALFLOW IDE · ANDROID 真机烧录' : 'SERIALFLOW IDE · ANDROID HARDWARE'}</span>
            </div>
            <h3 className="sf-ide-modal__title" id="sf-ide-modal-title">
              {isZh ? '在 SerialFlow IDE 中真机编译与烧录' : 'Flash Physical Hardware with SerialFlow IDE'}
            </h3>
          </div>
          <button
            type="button"
            className="sf-ide-modal__close"
            onClick={onClose}
            aria-label={isZh ? '关闭' : 'Close'}
          >
            <X size={15} />
          </button>
        </div>

        <div className="sf-ide-modal__body">
          <p className="sf-ide-modal__desc">
            {isZh
              ? '用 Android 手机扫描下方二维码即可直接拉起 SerialFlow IDE 或前往 Google Play 安装。支持 100% 离线编译、USB OTG 直连烧录，以及 ESP32 / RP2040 / UNO R4 / nRF52 等更多芯片。'
              : 'Scan with your Android phone to launch SerialFlow IDE directly or install from Google Play. Compile 100% offline and flash Arduino AVR, ESP32, RP2040, UNO R4, and nRF52 over USB OTG or Wi-Fi OTA.'}
          </p>

          <div className="sf-ide-modal__qr-row">
            <div
              className="sf-ide-modal__qr-box"
              aria-label={isZh ? 'SerialFlow IDE App Link 二维码' : 'SerialFlow IDE App Link QR Code'}
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <div className="sf-ide-modal__meta">
              <div>
                <div className="sf-ide-modal__spec-label">
                  {isZh ? '预选开发板 FQBN' : 'TARGET BOARD FQBN'}
                </div>
                <div className="sf-ide-modal__spec-val">{fqbn}</div>
              </div>
              <div>
                <div className="sf-ide-modal__spec-label">
                  {isZh ? '工程名称' : 'SKETCH'}
                </div>
                <div className="sf-ide-modal__spec-val">{cleanName}.ino</div>
              </div>
              <div className="sf-ide-modal__chips">
                <span className="sf-ide-modal__chip">{isZh ? '100% 离线编译' : '100% Offline'}</span>
                <span className="sf-ide-modal__chip">USB OTG</span>
                <span className="sf-ide-modal__chip">ESP32 / RP2040</span>
              </div>
            </div>
          </div>

          <div className="sf-ide-modal__actions">
            <a
              className="sf-ide-modal__btn sf-ide-modal__btn--primary"
              href={playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSimulatorEvent('sim_playstore_click', { source, fqbn })}
            >
              <Smartphone size={14} />
              <span>{isZh ? '前往 Google Play' : 'Get on Google Play'}</span>
              <ExternalLink size={13} />
            </a>

            {sketchCode && (
              <button
                type="button"
                className="sf-ide-modal__btn"
                onClick={handleDownloadIno}
                title={isZh ? '下载当前 .ino 源码' : 'Download current .ino sketch'}
              >
                <Download size={14} />
                <span>.ino</span>
              </button>
            )}

            <button
              type="button"
              className="sf-ide-modal__btn"
              onClick={handleCopy}
              title={isZh ? '复制 App Link' : 'Copy App Link'}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? (isZh ? '已复制' : 'Copied') : (isZh ? '复制链接' : 'Copy Link')}</span>
            </button>
          </div>
        </div>

        <div className="sf-ide-modal__foot">
          <a
            href={ideLandingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackSimulatorEvent('sim_ide_landing_click', { source })}
          >
            {isZh ? '了解 SerialFlow IDE 详情 ↗' : 'Explore SerialFlow IDE ↗'}
          </a>
          <a href={SERIALFLOW_REPO} target="_blank" rel="noopener noreferrer">
            {isZh ? '开源协议 AGPLv3 · 源码' : 'AGPLv3 Open Source'}
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export interface OpenInSerialFlowIdeButtonProps {
  boardKind?: string | null;
  exampleId?: string | null;
  sketchName?: string | null;
  sketchCode?: string | null;
  source?: string;
  variant?: 'toolbar' | 'secondary';
}

export const OpenInSerialFlowIdeButton: React.FC<OpenInSerialFlowIdeButtonProps> = ({
  boardKind,
  exampleId,
  sketchName,
  sketchCode,
  source = 'toolbar',
  variant = 'toolbar',
}) => {
  const locale = useCurrentLocale();
  const isZh = locale.toLowerCase().startsWith('zh');
  const [modalOpen, setModalOpen] = useState(false);

  const handleClick = () => {
    const deepLinkUrl = buildIdeOpenUrl({
      boardKind,
      exampleId,
      sketchName,
      locale,
    });
    if (isAndroidDevice()) {
      trackSimulatorEvent('sim_ide_deeplink_open', {
        source,
        board_kind: boardKind || 'arduino-uno',
        example_id: exampleId || '',
      });
      window.location.href = deepLinkUrl;
      return;
    }
    trackSimulatorEvent('sim_ide_qr_modal_open', {
      source,
      board_kind: boardKind || 'arduino-uno',
      example_id: exampleId || '',
    });
    setModalOpen(true);
  };

  return (
    <>
      <button
        type="button"
        className={`sf-ide-cta${variant === 'secondary' ? ' sf-ide-cta--secondary' : ''}`}
        onClick={handleClick}
        title={
          isZh
            ? '在 Android 版 SerialFlow IDE 中真机编译并烧录'
            : 'Compile offline & flash physical boards on Android with SerialFlow IDE'
        }
      >
        <Smartphone size={variant === 'secondary' ? 16 : 13} />
        <span>{isZh ? '真机烧录 (IDE)' : 'Flash on Android'}</span>
      </button>

      <SerialFlowIdeModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        boardKind={boardKind}
        exampleId={exampleId}
        sketchName={sketchName}
        sketchCode={sketchCode}
        source={source}
      />
    </>
  );
};
