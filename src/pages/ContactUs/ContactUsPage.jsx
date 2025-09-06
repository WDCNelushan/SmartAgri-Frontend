import { useState } from 'react';
import Footer from "../../components/footer";
import Header from "../../components/header";
import { Mail, Phone, MapPin, Clock, Send, User, MessageCircle } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Textarea } from '@/components/ui/textarea';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { Label } from '@/components/ui/label';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    userType: '',
    subject: '',
    message: ''
  });

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     // Handle form submission here
//     console.log('Form submitted:', formData);
//     alert('Thank you for your message! We will get back to you soon.');
//   };

//   const handleInputChange = (field: string, value: string) => {
//     setFormData(prev => ({ ...prev, [field]: value }));
//   };

  return (
    <div className='min-h-screen w-full'>
      <Header />

      <div className='w-full min-h-[calc(100vh-140px)] bg-gradient-to-b from-green-50 to-white'>
        
        {/* Hero Section */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-green-800 rounded-full flex items-center justify-center">
                <MessageCircle className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-bold text-green-800 mb-4">Contact Us</h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Get in touch with our team. We're here to help farmers and buyers connect for a sustainable future.
            </p>
          </div>
        </section>

        {/* Contact Form and Info Section */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12">
              
              {/* Contact Form */}
              <Card className="border-green-100 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl text-green-800">Send us a Message</CardTitle>
                  <CardDescription>
                    Fill out the form below and we'll get back to you as soon as possible.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name *</Label>
                        <Input
                          id="name"
                          type="text"
                          placeholder="Enter your full name"
                          value={formData.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          required
                          className="border-green-200 focus:border-green-800"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter your email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          required
                          className="border-green-200 focus:border-green-800"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="Enter your phone number"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="border-green-200 focus:border-green-800"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="userType">I am a *</Label>
                        <Select onValueChange={(value) => handleInputChange('userType', value)} required>
                          <SelectTrigger className="border-green-200 focus:border-green-800">
                            <SelectValue placeholder="Select your role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="farmer">Farmer</SelectItem>
                            <SelectItem value="buyer">Buyer</SelectItem>
                            <SelectItem value="supplier">Supplier</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subject">Subject *</Label>
                      <Input
                        id="subject"
                        type="text"
                        placeholder="What is this regarding?"
                        value={formData.subject}
                        onChange={(e) => handleInputChange('subject', e.target.value)}
                        required
                        className="border-green-200 focus:border-green-800"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        placeholder="Tell us more about your inquiry..."
                        value={formData.message}
                        onChange={(e) => handleInputChange('message', e.target.value)}
                        required
                        rows={5}
                        className="border-green-200 focus:border-green-800"
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full bg-green-800 hover:bg-green-700 text-white py-3 rounded-lg font-medium transition-colors duration-200"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Send Message
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Contact Information */}
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl font-bold text-green-800 mb-6">Get in Touch</h2>
                  <p className="text-gray-600 mb-8">
                    We're here to help you connect with the right partners in the agricultural ecosystem. 
                    Reach out to us through any of the following channels.
                  </p>
                </div>

                <div className="space-y-6">
                  <Card className="border-green-100 hover:shadow-lg transition-shadow duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Phone className="w-6 h-6 text-green-800" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-green-800 mb-1">Phone</h3>
                          <p className="text-gray-600">+1 (555) 123-4567</p>
                          <p className="text-gray-600">+1 (555) 987-6543</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-green-100 hover:shadow-lg transition-shadow duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Mail className="w-6 h-6 text-green-800" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-green-800 mb-1">Email</h3>
                          <p className="text-gray-600">info@smartagri.com</p>
                          <p className="text-gray-600">support@smartagri.com</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-green-100 hover:shadow-lg transition-shadow duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <MapPin className="w-6 h-6 text-green-800" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-green-800 mb-1">Address</h3>
                          <p className="text-gray-600">123 Agriculture Street</p>
                          <p className="text-gray-600">Farm City, FC 12345</p>
                          <p className="text-gray-600">United States</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-green-100 hover:shadow-lg transition-shadow duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Clock className="w-6 h-6 text-green-800" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-green-800 mb-1">Business Hours</h3>
                          <p className="text-gray-600">Monday - Friday: 8:00 AM - 6:00 PM</p>
                          <p className="text-gray-600">Saturday: 9:00 AM - 4:00 PM</p>
                          <p className="text-gray-600">Sunday: Closed</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 px-4 bg-green-50">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-green-800 mb-12">Frequently Asked Questions</h2>
            <div className="grid md:grid-cols-2 gap-8">
              
              <Card className="border-green-100 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-green-800 mb-3">How do I register as a farmer?</h3>
                  <p className="text-gray-600">
                    Simply click on "For Farmers" in our navigation menu and follow the registration process. 
                    You'll need to provide basic information about your farm and products.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-green-100 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-green-800 mb-3">What are the fees for using the platform?</h3>
                  <p className="text-gray-600">
                    Registration is free for all users. We charge a small transaction fee only when 
                    successful deals are completed through our platform.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-green-100 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-green-800 mb-3">How do you ensure product quality?</h3>
                  <p className="text-gray-600">
                    We have a verification system for all farmers and implement quality checks. 
                    Buyers can also rate and review their purchases to maintain transparency.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-green-100 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-green-800 mb-3">What support do you provide?</h3>
                  <p className="text-gray-600">
                    We offer 24/7 customer support, agricultural expert consultations, 
                    and assistance with logistics and payment processing.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-green-800 mb-4">Ready to Get Started?</h2>
            <p className="text-lg text-gray-600 mb-8">
              Join our community of farmers and buyers working together for sustainable agriculture.
            </p>
            <div className="space-x-4">
              <Button className="bg-green-800 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200">
                Register as Farmer
              </Button>
              <Button variant="outline" className="border-2 border-green-800 text-green-800 hover:bg-green-800 hover:text-white px-8 py-3 rounded-lg font-medium transition-all duration-200">
                Register as Buyer
              </Button>
            </div>
          </div>
        </section>

      </div>
      
      <Footer />
    </div>
  );
}