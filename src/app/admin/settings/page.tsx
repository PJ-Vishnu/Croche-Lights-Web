'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/hooks/use-settings";
import { apiFetch } from "@/lib/api";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function AdminSettingsPage() {
    const { toast } = useToast();
    const { settings, loading } = useSettings();
    const [isContactSubmitting, setIsContactSubmitting] = useState(false);
    const [isCredentialsSubmitting, setIsCredentialsSubmitting] = useState(false);
    const [whatsappNumber, setWhatsappNumber] = useState(settings?.whatsappNumber || '');

    useEffect(() => {
        if (settings) {
            setWhatsappNumber(settings.whatsappNumber);
        }
    }, [settings]);

    const handleContactSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsContactSubmitting(true);
        try {
            await apiFetch('/api/admin/settings/contact', {
                method: 'PUT',
                body: JSON.stringify({ whatsappNumber }),
            });
            toast({
                title: "Settings Saved",
                description: "Your WhatsApp number has been updated.",
            });
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error saving settings",
                description: error instanceof Error ? error.message : "The settings could not be saved.",
            });
        } finally {
            setIsContactSubmitting(false);
        }
    }

    const handleCredentialsSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsCredentialsSubmitting(true);
        const form = event.currentTarget;
        const formData = new FormData(form);
        const currentPassword = formData.get('current-password') as string;
        const newPassword = formData.get('new-password') as string;
        const confirmPassword = formData.get('confirm-password') as string;

        if (newPassword !== confirmPassword) {
            toast({ variant: "destructive", title: "Error", description: "New passwords do not match." });
            setIsCredentialsSubmitting(false);
            return;
        }

        try {
            await apiFetch('/api/auth/change-password', {
                method: 'POST',
                body: JSON.stringify({ currentPassword, newPassword }),
            });
            toast({
                title: "Credentials Updated",
                description: "Your password has been changed successfully.",
            });
            form.reset();
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Error updating password",
                description: error instanceof Error ? error.message : "Please check your current password and try again.",
            });
        } finally {
            setIsCredentialsSubmitting(false);
        }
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
                                    <Input 
                                        id="whatsapp-number" 
                                        name="whatsapp-number" 
                                        placeholder="e.g. 11234567890" 
                                        value={whatsappNumber}
                                        onChange={(e) => setWhatsappNumber(e.target.value)}
                                        disabled={loading || isContactSubmitting}
                                    />
                                    <p className="text-sm text-muted-foreground">This number will be used for the 'Buy on WhatsApp' button.</p>
                                </div>
                                <Button type="submit" disabled={loading || isContactSubmitting}>
                                    {isContactSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Changes
                                </Button>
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
                                    <PasswordInput id="current-password" name="current-password" autoComplete="current-password" required disabled={isCredentialsSubmitting}/>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="new-password">New Password</Label>
                                    <PasswordInput id="new-password" name="new-password" autoComplete="new-password" required disabled={isCredentialsSubmitting}/>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                                    <PasswordInput id="confirm-password" name="confirm-password" autoComplete="new-password" required disabled={isCredentialsSubmitting}/>
                                </div>
                                <Button type="submit" disabled={isCredentialsSubmitting}>
                                    {isCredentialsSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Update Password
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
