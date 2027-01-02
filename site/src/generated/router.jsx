import { Page } from './Page.jsx'
import { MastersPage } from './pages/masters.jsx'
import { LibraryPage } from './pages/library.jsx'
import { BOOK_REDIRECTS, BookReaderPage } from '../interactive/reader/BookReaderPage.jsx'
import { PracticePage } from './pages/practice.jsx'
import { QuizPage } from './pages/quiz.jsx'
import { BookingPage } from './pages/booking.jsx'
import { MethodPage } from './pages/method.jsx'
import { LoginPage } from '../interactive/pages/account/LoginPage.jsx'
import { AccountPracticesPage } from '../interactive/pages/account/AccountPracticesPage.jsx'
import { AccountHistoryPage } from '../interactive/pages/account/AccountHistoryPage.jsx'
import { AccountProfilePage } from '../interactive/pages/account/AccountProfilePage.jsx'
import { AccountPackagePage } from '../interactive/pages/account/AccountPackagePage.jsx'
import { PracticeDetailPage } from '../interactive/pages/account/PracticeDetailPage.jsx'
import { ThanksBookingPage } from './pages/thanks-booking.jsx'
import { ThanksPurchasePage } from './pages/thanks-purchase.jsx'
import { PracticePainPage, PracticeWarmthPage, PracticeFearPage, PracticeAngerPage, PracticeIndignationPage, PracticePridePage, PracticeConfusionPage } from '../interactive/pages/practice/CodePage.jsx'
import { PaymentFailedPage } from '../interactive/pages/practice/NoticePages.jsx'
import { PracticeAnxietyPage, PracticeReleasePage, PracticeStrengthPage, PracticeEveningPage } from '../interactive/pages/practice/FreePracticePage.jsx'
import { PackageCodesPage, PackageSpacePage, PackageFullLifePage } from '../interactive/pages/practice/PackagePage.jsx'
import { GiftPage } from '../interactive/pages/gift/GiftPage.jsx'
import { NotFoundPage } from './pages/not-found.jsx'
import { LegalTermsPage } from './pages/legal-terms.jsx'
import { LegalPrivacyPage } from './pages/legal-privacy.jsx'
import { LegalRefundPage } from './pages/legal-refund.jsx'
import { LegalConsentPage } from './pages/legal-consent.jsx'
import { CheckoutConfirmPage } from './pages/checkout-confirm.jsx'

export const ROUTES = {
  '/': Page,
  '/index.html': Page,
  '/masters.html': MastersPage,
  '/library.html': LibraryPage,
  '/library/book.html': BookReaderPage,
  ...BOOK_REDIRECTS,
  '/practice.html': PracticePage,
  '/quiz.html': QuizPage,
  '/booking.html': BookingPage,
  '/method.html': MethodPage,
  '/login.html': LoginPage,
  '/account-practices.html': AccountPracticesPage,
  '/account-history.html': AccountHistoryPage,
  '/account-profile.html': AccountProfilePage,
  '/account-package.html': AccountPackagePage,
  '/practice-anxiety.html': PracticeAnxietyPage,
  '/practice-release.html': PracticeReleasePage,
  '/practice-strength.html': PracticeStrengthPage,
  '/practice-pain.html': PracticePainPage,
  '/practice-warmth.html': PracticeWarmthPage,
  '/practice-fear.html': PracticeFearPage,
  '/practice-anger.html': PracticeAngerPage,
  '/practice-indignation.html': PracticeIndignationPage,
  '/practice-pride.html': PracticePridePage,
  '/practice-confusion.html': PracticeConfusionPage,
  '/package-codes.html': PackageCodesPage,
  '/package-space.html': PackageSpacePage,
  '/payment-failed.html': PaymentFailedPage,
  '/practice-evening.html': PracticeEveningPage,
  '/package-full-life.html': PackageFullLifePage,
  '/practice-detail.html': PracticeDetailPage,
  '/thanks-booking.html': ThanksBookingPage,
  '/thanks-purchase.html': ThanksPurchasePage,
  '/gift.html': GiftPage,
  '/not-found.html': NotFoundPage,
  '/legal-terms.html': LegalTermsPage,
  '/legal-privacy.html': LegalPrivacyPage,
  '/legal-refund.html': LegalRefundPage,
  '/legal-consent.html': LegalConsentPage,
  '/checkout-confirm.html': CheckoutConfirmPage,
}
