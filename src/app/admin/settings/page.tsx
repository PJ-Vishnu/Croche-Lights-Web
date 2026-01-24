'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettingsPage() {
    const { toast } = useToast();

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const whatsappNumber = formData.get('whatsapp-number');
        console.log("Updating WhatsApp Number to:", whatsappNumber);
        // Here you would save the number to your backend
        toast({
            title: "Settings Saved",
            description: "Your WhatsApp number has been updated.",
        })
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Settings</h1>
            <Card className="max-w-xl">
                <CardHeader>
                    <CardTitle>Contact Information</CardTitle>
                    <CardDescription>Update contact details for your customers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="whatsapp-number">WhatsApp Number</Label>
                                <Input id="whatsapp-number" name="whatsapp-number" placeholder="e.g. 11234567890" defaultValue="11234567890" />
                                <p className="text-sm text-muted-foreground">This number will be used for the 'Buy on WhatsApp' button.</p>
                            </div>
                            <Button type="submit">Save Changes</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
