import { AirportJourney } from '@/src/widgets/AirportJourney';
import { About } from '@/src/widgets/About';
import { Advantages } from '@/src/widgets/Advantages';
import { Documents } from '@/src/widgets/Documents';
import { Faq } from '@/src/widgets/Faq';
import { Contact } from '@/src/widgets/Contact';

/**
 * MainPage — главная страница: путешествие по изометрическому аэропорту,
 * затем компания, преимущества, документация, вопросы и форма заявки
 */
export default function MainPage() {
  return (
    <>
      <AirportJourney />
      <About number="01" />
      <Advantages number="02" />
      <Documents number="03" />
      <Faq number="04" />
      <Contact />
    </>
  );
}
