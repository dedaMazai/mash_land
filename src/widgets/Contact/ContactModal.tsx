'use client';

import { createContext, useCallback, useContext, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Button, type ButtonSize, type ButtonVariant } from '@/src/shared/ui/Button';
import { Modal } from '@/src/shared/ui/Modal';
import { ContactPanel, type ContactTopic } from './Contact';

interface ContactRequest {
  /** Тема, отмеченная в форме заранее */
  topic?: ContactTopic;
  /** Готовый текст сообщения */
  message?: string;
}

type OpenRequest = (request: ContactRequest) => void;

const ContactModalContext = createContext<OpenRequest | null>(null);

interface ContactModalProviderProps {
  children: ReactNode;
}

/**
 * Заявка без ухода со страницы: одно модальное окно на страницу с тем же блоком,
 * что и секция «Контакты» на главной (контакты слева, форма справа).
 * Форма монтируется только в открытом окне — капча не грузится зря.
 */
export function ContactModalProvider({ children }: ContactModalProviderProps) {
  const t = useTranslations('contact');
  const tA11y = useTranslations('a11y');
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<ContactRequest & { id: number }>({ id: 0 });

  const openRequest = useCallback<OpenRequest>((next) => {
    setRequest((prev) => ({ ...next, id: prev.id + 1 }));
    setOpen(true);
  }, []);

  return (
    <ContactModalContext.Provider value={openRequest}>
      {children}
      <Modal open={open} onClose={() => setOpen(false)} label={t('title')} closeLabel={tA11y('closeDialog')}>
        <ContactPanel
          key={request.id}
          defaultTopics={request.topic ? [request.topic] : []}
          defaultMessage={request.message}
          revealOnScroll={false}
        />
      </Modal>
    </ContactModalContext.Provider>
  );
}

interface ContactRequestButtonProps extends ContactRequest {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  addonLeft?: ReactNode;
  className?: string;
}

/** Кнопка дизайн-системы, открывающая окно заявки; без провайдера ведёт к форме на главной */
export function ContactRequestButton({ topic, message, children, ...buttonProps }: ContactRequestButtonProps) {
  const openRequest = useContext(ContactModalContext);
  if (!openRequest) {
    return (
      <Button as="link" href={topic ? `/?service=${topic}#contact` : '/#contact'} {...buttonProps}>
        {children}
      </Button>
    );
  }
  return (
    <Button onClick={() => openRequest({ topic, message })} aria-haspopup="dialog" {...buttonProps}>
      {children}
    </Button>
  );
}

type ContactRequestLinkProps = ContactRequest & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onClick'>;

/** Компактный триггер окна заявки со своими стилями (например, «Запросить →» у документа) */
export function ContactRequestLink({ topic, message, className, children, ...rest }: ContactRequestLinkProps) {
  const openRequest = useContext(ContactModalContext);
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => openRequest?.({ topic, message })}
      {...rest}
    >
      {children}
    </button>
  );
}
