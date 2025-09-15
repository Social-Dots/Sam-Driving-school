
import React, { useState, useEffect, useCallback } from 'react';
import { Document } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, File, Download, Trash2, Calendar as CalendarIcon, AlertTriangle } from "lucide-react";
import { UploadFile } from '@/api/integrations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, isBefore, differenceInDays } from 'date-fns';
import { Badge } from "@/components/ui/badge";

export default function StudentDocuments({ studentId }) {
    const [documents, setDocuments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    
    // Form state
    const [fileToUpload, setFileToUpload] = useState(null);
    const [category, setCategory] = useState('other');
    const [expiresAt, setExpiresAt] = useState('');

    const loadDocuments = useCallback(async () => {
        setIsLoading(true);
        try {
            const docs = await Document.filter({ student_id: studentId });
            setDocuments(docs);
        } catch (error) {
            console.error("Failed to load documents:", error);
        } finally {
            setIsLoading(false);
        }
    }, [studentId]);

    useEffect(() => {
        loadDocuments();
    }, [studentId, loadDocuments]);

    const handleFileUpload = async (event) => {
        event.preventDefault();
        if (!fileToUpload) return;

        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file: fileToUpload });
            
            await Document.create({
                student_id: studentId,
                file_name: fileToUpload.name,
                file_url: file_url,
                category: category,
                expires_at: expiresAt || null,
            });

            // Reset form and reload
            setFileToUpload(null);
            setCategory('other');
            setExpiresAt('');
            loadDocuments();
        } catch (error) {
            console.error("Failed to upload file and create document:", error);
        }
        setIsUploading(false);
    };

    const handleRemoveFile = async (docId) => {
        try {
            await Document.delete(docId);
            loadDocuments();
        } catch (error) {
            console.error("Failed to remove document:", error);
        }
    };

    const getExpiryBadge = (dateString) => {
        if (!dateString) return null;
        const expiryDate = new Date(dateString);
        if (isNaN(expiryDate.getTime())) { // Check for invalid date
            return null;
        }
        const today = new Date();
        const daysUntilExpiry = differenceInDays(expiryDate, today);

        if (isBefore(expiryDate, today)) {
            return <Badge variant="destructive" className="ml-2">Expired</Badge>;
        }
        if (daysUntilExpiry <= 7) {
            return <Badge variant="destructive" className="ml-2 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Expires in {daysUntilExpiry} days</Badge>;
        }
        if (daysUntilExpiry <= 30) {
            return <Badge variant="secondary" className="ml-2 bg-amber-100 text-amber-800">Expires in {daysUntilExpiry} days</Badge>;
        }
        return null;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Student Documents
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Upload Form */}
                <form onSubmit={handleFileUpload}>
                    <Card className="bg-slate-50 p-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                            <div className="space-y-2 col-span-2">
                                <Label htmlFor="file-upload">File</Label>
                                <Input id="file-upload" type="file" onChange={(e) => setFileToUpload(e.target.files[0])} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Select value={category} onValueChange={setCategory}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="license">License</SelectItem>
                                        <SelectItem value="permit">Permit</SelectItem>
                                        <SelectItem value="certificate">Certificate</SelectItem>
                                        <SelectItem value="consent">Consent Form</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="expires_at">Expires At (Optional)</Label>
                                <Input id="expires_at" type="date" value={expiresAt} onChange={e => setExpiresAt(e.target.value)} />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <Button type="submit" disabled={isUploading || !fileToUpload}>
                                {isUploading ? 'Uploading...' : 'Upload Document'}
                            </Button>
                        </div>
                    </Card>
                </form>

                {/* Files List */}
                <div className="space-y-3">
                    {documents.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            <p>No documents uploaded yet.</p>
                        </div>
                    ) : (
                        documents.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <File className="w-5 h-5 text-slate-500" />
                                    <div>
                                        <p className="font-medium text-slate-900">{doc.file_name}</p>
                                        <p className="text-sm text-slate-500">
                                            <Badge variant="outline" className="mr-2">{doc.category}</Badge>
                                            {doc.expires_at ? `Expires: ${format(new Date(doc.expires_at), 'MMM d, yyyy')}` : 'No Expiry'}
                                            {getExpiryBadge(doc.expires_at)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button asChild variant="outline" size="sm">
                                        <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                                            <Download className="w-4 h-4 mr-1" /> View
                                        </a>
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleRemoveFile(doc.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
                <div className="text-xs text-slate-500 p-3 rounded">
                    <strong>Note:</strong> The system cannot automatically send expiry alerts. Please monitor expiry dates manually.
                </div>
            </CardContent>
        </Card>
    );
}
