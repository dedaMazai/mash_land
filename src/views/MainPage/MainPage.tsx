import { SiteJourney } from '@/src/widgets/SiteJourney';
import { Lifecycle } from '@/src/widgets/Lifecycle';
import { Modules } from '@/src/widgets/Modules';
import { MobileApp } from '@/src/widgets/MobileApp';
import { Platform } from '@/src/widgets/Platform';
import { Launch } from '@/src/widgets/Launch';
import { Documents } from '@/src/widgets/Documents';
import { Faq } from '@/src/widgets/Faq';
import { Contact } from '@/src/widgets/Contact';

/**
 * MainPage — главная: стройплощадка с участками-модулями, затем полный цикл,
 * состав продукта, мобильное приложение, установка и безопасность, условия запуска,
 * документация, вопросы и заявка. Тёмные и светлые секции чередуются, как на gopdp.ru.
 */
export default function MainPage() {
  return (
    <>
      <SiteJourney />
      <Lifecycle number="01" />
      <Modules number="02" />
      <MobileApp number="03" />
      <Platform number="04" />
      <Launch number="05" />
      <Documents number="06" />
      <Faq number="07" />
      <Contact />
    </>
  );
}
