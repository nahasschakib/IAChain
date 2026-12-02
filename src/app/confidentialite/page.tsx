import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Politique de confidentialité · IAChain" };

export default function ConfidentialitePage() {
  return (
    <LegalPage
      titre="Politique de confidentialité"
      miseAJour="2 décembre 2026"
      intro="IAChain est une plateforme d'agents IA pour les processus métier, éditée par SOCYTAY SARL (Maroc). Cette page explique quelles données personnelles nous traitons, pourquoi, et quels sont vos droits."
      autre={{ href: "/conditions", label: "Conditions d'utilisation" }}
      sections={[
        {
          titre: "1. Responsable du traitement et sous-traitant",
          paragraphes: [
            "Pour vos données de compte, d'organisation et de fonctionnement (rubrique 2), le responsable du traitement est SOCYTAY SARL, éditeur d'IAChain. Pour toute question relative à vos données : contact@socytay.ma.",
            "Les contenus que vous confiez à la plateforme peuvent contenir des données personnelles de vos propres clients, contacts ou salariés. Pour ces contenus, vous restez responsable du traitement et SOCYTAY SARL agit comme sous-traitant : nous les traitons uniquement sur vos instructions et pour fournir le service, nous en assurons la confidentialité et la sécurité, et nous les supprimons ou vous les restituons à la fin du contrat (rubrique 6). Il vous appartient de disposer d'une base légale pour ces données, d'informer les personnes concernées et d'accomplir vos propres formalités auprès de la CNDP lorsque la loi l'exige.",
          ],
        },
        {
          titre: "2. Données que nous traitons",
          paragraphes: [
            "Données de compte : nom, adresse e-mail et photo de profil, obtenus lors de votre inscription ou de votre connexion avec Google ou par e-mail.",
            "Données d'organisation : nom de votre organisation, rôles des membres, paramètres et préférences.",
            "Contenus que vous confiez à la plateforme : documents, e-mails, demandes et informations métier que vous saisissez ou que vous choisissez de connecter, ainsi que les résultats produits par les agents.",
            "Données de fonctionnement : journaux d'activité, approbations, historique d'exécution des agents, données de facturation de votre abonnement.",
          ],
        },
        {
          titre: "3. Finalités",
          paragraphes: [
            "Nous utilisons ces données pour créer et sécuriser votre compte, fournir les fonctionnalités d'IAChain, assurer le support, facturer l'abonnement et améliorer la fiabilité du service. Nous ne vendons pas vos données et nous ne les utilisons pas pour de la publicité.",
          ],
        },
        {
          titre: "4. Données Google et connexion de messagerie",
          paragraphes: [
            "Si vous vous connectez avec Google, nous recevons uniquement votre nom, votre adresse e-mail et votre photo de profil.",
            "Si vous connectez volontairement une boîte Gmail à IAChain, l'accès sert exclusivement à fournir la fonctionnalité que vous avez activée (lecture et préparation de réponses). Ces données ne sont ni vendues, ni transférées à des tiers à des fins publicitaires, ni utilisées pour entraîner des modèles d'IA. L'utilisation par IAChain des informations reçues des API Google respecte la politique de Google sur les données des utilisateurs des services API, y compris ses exigences d'utilisation limitée. Vous pouvez retirer cet accès à tout moment depuis IAChain ou depuis votre compte Google.",
          ],
        },
        {
          titre: "5. Prestataires et transferts",
          paragraphes: [
            "Pour fournir le service, nous faisons appel à des prestataires techniques : Vercel (hébergement de l'application), Neon (base de données), Clerk (authentification), Anthropic (traitement par des modèles d'IA) et Brave Search (moteur de recherche web, qui reçoit les requêtes des fonctions de veille). Ces prestataires traitent les données pour notre compte et selon nos instructions. Certaines données peuvent donc être traitées hors du Maroc, notamment aux États-Unis.",
          ],
        },
        {
          titre: "6. Conservation",
          paragraphes: [
            "Pendant votre essai ou votre abonnement, vos données sont conservées pour la durée du service. À la fin de l'essai ou de l'abonnement, la durée de conservation dépend de leur nature :",
            "Contenus que vous nous confiez (documents, e-mails, demandes, résultats et historique d'exécution des agents) : supprimés 90 jours après la fin, ce délai vous permettant de les récupérer.",
            "Données de compte, d'organisation et d'approbation, et journaux ne contenant pas de contenus : conservés 5 ans, à titre de preuve du contrat et pour la durée de prescription, puis supprimés ou anonymisés.",
            "Données de facturation et documents comptables : conservés 10 ans, conformément aux obligations légales comptables et fiscales.",
            "Sur demande écrite, nous supprimons vos contenus avant ces délais, sous réserve de ces obligations.",
          ],
        },
        {
          titre: "7. Sécurité",
          paragraphes: [
            "Les données de chaque organisation sont isolées des autres. L'accès est protégé par une authentification et par des rôles. Nous appliquons des mesures techniques et organisationnelles raisonnables pour protéger vos données, sans pouvoir garantir une sécurité absolue.",
          ],
        },
        {
          titre: "8. Cookies",
          paragraphes: [
            "IAChain utilise uniquement les cookies nécessaires au fonctionnement du service, notamment pour maintenir votre session connectée. Nous n'utilisons pas de cookies publicitaires.",
          ],
        },
        {
          titre: "9. Vos droits",
          paragraphes: [
            "Conformément à la loi marocaine n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel, vous disposez d'un droit d'accès, de rectification et d'opposition, ainsi que d'un droit de demander la suppression de vos données. Pour les exercer, écrivez à contact@socytay.ma. Vous pouvez aussi vous adresser à la Commission nationale de contrôle de la protection des données à caractère personnel (CNDP).",
          ],
        },
        {
          titre: "10. Modifications",
          paragraphes: [
            "Nous pouvons mettre à jour cette politique. La date de dernière mise à jour figure en haut de cette page.",
          ],
        },
      ]}
    />
  );
}