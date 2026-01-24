'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettingsPage() {
    const { toast } = useToast();

    const handleContactSubmit = (event: React.FormEvent<HTMLFormElement>) => {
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

    const handleCredentialsSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const currentPassword = formData.get('current-password');
        const newPassword = formData.get('new-password');
        const confirmPassword = formData.get('confirm-password');

        if (newPassword !== confirmPassword) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "New passwords do not match.",
            });
            return;
        }

        console.log("Updating credentials...", { currentPassword, newPassword });
        // Here you would call an API to update the password
        toast({
            title: "Credentials Updated",
            description: "Your password has been changed successfully.",
        });
        (event.target as HTMLFormElement).reset();
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Settings</h1>
            <div className="grid gap-8 max-w-xl">
                <Card>
                    <CardHeader>
                        <CardTitle>Contact Information</CardTitle>
                        <CardDescription>Update contact details for your customers.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleContactSubmit}>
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
                <Card>
                    <CardHeader>
                        <CardTitle>Security</CardTitle>
                        <CardDescription>Change your account password.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCredentialsSubmit}>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="current-password">Current Password</Label>
                                    <Input id="current-password" name="current-password" type="password" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="new-password">New Password</Label>
                                    <Input id="new-password" name="new-password" type="password" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                                    <Input id="confirm-password" name="confirm-password" type="password" required />
                                </div>
                                <Button type="submit">Update Password</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
