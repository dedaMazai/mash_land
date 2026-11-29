import { Hero } from '@/src/widgets/Hero';
import { Advantages } from '@/src/widgets/Advantages';
import { About } from '@/src/widgets/About';
import { Faq } from '@/src/widgets/Faq';
import { Contact } from '@/src/widgets/Contact';

/**
 * MainPage - главная страница лендинга со всеми секциями
 */
export default function MainPage() {
  return (
    <>
      <Hero />
      <About />
      <Advantages />
      <Faq number="04" />
      <Contact />
    </>
  );
}
