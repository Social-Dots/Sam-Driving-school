import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Calendar, Phone } from 'lucide-react';
import { createPageUrl } from '@/utils';

export default function BookingSuccess() {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const name = queryParams.get('name') || 'there';

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <Card className="w-full max-w-lg shadow-2xl border-0">
                <CardHeader className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full mx-auto flex items-center justify-center mb-4">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <CardTitle className="text-3xl">Thanks, {name}!</CardTitle>
                    <CardDescription className="text-lg text-slate-600 pt-2">
                        We've received your request. A coordinator will contact you shortly to confirm your lesson time.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row gap-4 justify-center">
                     <Link to={createPageUrl("Home")}>
                        <Button variant="outline" className="w-full">
                            <Calendar className="w-4 h-4 mr-2" />
                            Back to Home
                        </Button>
                    </Link>
                    <a href="tel:+14165553748">
                        <Button className="w-full">
                            <Phone className="w-4 h-4 mr-2" />
                            Call Now
                        </Button>
                    </a>
                </CardContent>
            </Card>
        </div>
    );
}