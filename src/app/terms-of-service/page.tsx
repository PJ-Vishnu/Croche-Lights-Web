import { Animated } from '@/components/Animated';

export default function TermsOfServicePage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="max-w-3xl mx-auto">
        <Animated>
          <h1 className="text-4xl md:text-5xl font-bold mb-8">Terms of Service</h1>
          <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
            <p>Last updated: {new Date().toLocaleDateString()}</p>
            
            <p>
              Please read these terms and conditions carefully before using Our Service.
            </p>

            <h2 className="text-2xl font-bold">1. Agreement to Terms</h2>
            <p>
              By using our website, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, then you do not have permission to access the website.
            </p>

            <h2 className="text-2xl font-bold">2. Intellectual Property</h2>
            <p>
              The Service and its original content, features and functionality are and will remain the exclusive property of croche.lights and its licensors.
            </p>

            <h2 className="text-2xl font-bold">3. Links To Other Web Sites</h2>
            <p>
              Our Service may contain links to third-party web sites or services that are not owned or controlled by croche.lights.
            </p>
            <p>
              croche.lights has no control over, and assumes no responsibility for, the content, privacy policies, or practices of any third party web sites or services. You further acknowledge and agree that croche.lights shall not be responsible or liable, directly or indirectly, for any damage or loss caused or alleged to be caused by or in connection with use of or reliance on any such content, goods or services available on or through any such web sites or services.
            </p>

            <h2 className="text-2xl font-bold">4. Termination</h2>
            <p>
              We may terminate or suspend your access to our Service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
            </p>

            <h2 className="text-2xl font-bold">5. Limitation Of Liability</h2>
            <p>
              In no event shall croche.lights, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
            </p>
            
            <h2 className="text-2xl font-bold">6. Governing Law</h2>
            <p>
              These Terms shall be governed and construed in accordance with the laws of the jurisdiction, without regard to its conflict of law provisions.
            </p>
            
            <h2 className="text-2xl font-bold">7. Changes</h2>
            <p>
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. What constitutes a material change will be determined at our sole discretion.
            </p>

            <h2 className="text-2xl font-bold">8. Contact Us</h2>
            <p>
              If you have any questions about these Terms, please contact us.
            </p>
          </div>
        </Animated>
      </div>
    </div>
  );
}
