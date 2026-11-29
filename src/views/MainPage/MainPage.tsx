import { AirportJourney } from '@/src/widgets/AirportJourney';
import { Advantages } from '@/src/widgets/Advantages';
import { About } from '@/src/widgets/About';
import { Faq } from '@/src/widgets/Faq';
import { Contact } from '@/src/widgets/Contact';

/**
 * MainPage — главная страница: путешествие по изометрическому аэропорту,
 * затем компания, преимущества, вопросы и форма заявки
 */
export default function MainPage() {
  return (
    <>
      <AirportJourney />
      <About />
      <Advantages />
      <Faq number="04" />
      <Contact />
    </>
  );
}
