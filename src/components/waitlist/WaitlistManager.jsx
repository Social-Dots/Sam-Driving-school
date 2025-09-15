import React, { useState, useEffect, useCallback } from 'react';
import { Waitlist, LessonType, Instructor } from '@/api/entities';
import { notifyWaitlistForSlot, expireHeldSlots } from '../booking/WaitlistNotifier';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { 
    Bell, 
    Clock, 
    Mail, 
    Phone, 
    User, 
    MapPin, 
    ArrowUp, 
    ArrowDown, 
    Trash2,
    Send,
    RefreshCw
} from 'lucide-react';
import { format, isAfter } from 'date-fns';

export default function WaitlistManager() {
    const [waitlistEntries, setWaitlistEntries] = useState([]);
    const [lessonTypes, setLessonTypes] = useState([]);
    const [instructors, setInstructors] = useState([]);
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [filterStatus, setFilterStatus] = useState('pending');
    const [filterDate, setFilterDate] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [waitlistData, lessonTypesData, instructorsData] = await Promise.all([
                Waitlist.list('-priority_score'),
                LessonType.list(),
                Instructor.list()
            ]);
            
            setWaitlistEntries(waitlistData);
            setLessonTypes(lessonTypesData);
            setInstructors(instructorsData);
        } catch (error) {
            console.error('Failed to load waitlist data:', error);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadData();
        
        // Set up auto-refresh to check for expired holds
        const interval = setInterval(async () => {
            await expireHeldSlots();
            loadData();
        }, 60000); // Check every minute

        return () => clearInterval(interval);
    }, [loadData]);

    const handlePriorityChange = async (entryId, direction) => {
        const entry = waitlistEntries.find(e => e.id === entryId);
        if (!entry) return;

        const newScore = direction === 'up' 
            ? entry.priority_score - 1000 
            : entry.priority_score + 1000;

        try {
            await Waitlist.update(entryId, { priority_score: newScore });
            loadData();
        } catch (error) {
            console.error('Failed to update priority:', error);
        }
    };

    const handleManualNotify = async (entry) => {
        try {
            const [date, time, lessonType] = entry.slot_key.split('_');
            await notifyWaitlistForSlot(date, time, lessonType, entry.instructor_preference);
            loadData();
        } catch (error) {
            console.error('Failed to send notification:', error);
        }
    };

    const handleRemove = async (entryId) => {
        if (!confirm('Are you sure you want to remove this entry from the waitlist?')) {
            return;
        }

        try {
            await Waitlist.update(entryId, { status: 'cancelled' });
            loadData();
        } catch (error) {
            console.error('Failed to remove entry:', error);
        }
    };

    const handleAddNote = async (entryId, note) => {
        try {
            await Waitlist.update(entryId, { notes: note });
            setSelectedEntry(null);
            loadData();
        } catch (error) {
            console.error('Failed to add note:', error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-blue-100 text-blue-800';
            case 'notified': return 'bg-yellow-100 text-yellow-800';
            case 'holding': return 'bg-orange-100 text-orange-800';
            case 'converted': return 'bg-green-100 text-green-800';
            case 'expired': return 'bg-gray-100 text-gray-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const isHoldExpired = (entry) => {
        if (entry.status !== 'notified' || !entry.hold_expires_at) return false;
        return isAfter(new Date(), new Date(entry.hold_expires_at));
    };

    const filteredEntries = waitlistEntries.filter(entry => {
        const statusMatch = filterStatus === 'all' || entry.status === filterStatus;
        const dateMatch = !filterDate || entry.requested_date === filterDate;
        return statusMatch && dateMatch;
    });

    if (isLoading) {
        return <div className="p-6 text-center">Loading waitlist...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Waitlist Management</h2>
                    <p className="text-slate-600">Manage and notify students on lesson waitlists</p>
                </div>
                <Button onClick={loadData} variant="outline">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="text-sm font-medium text-slate-700">Status</label>
                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="notified">Notified</SelectItem>
                                    <SelectItem value="holding">Holding</SelectItem>
                                    <SelectItem value="converted">Converted</SelectItem>
                                    <SelectItem value="expired">Expired</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex-1">
                            <label className="text-sm font-medium text-slate-700">Date</label>
                            <Input
                                type="date"
                                value={filterDate}
                                onChange={(e) => setFilterDate(e.target.value)}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Waitlist Entries */}
            <div className="space-y-4">
                {filteredEntries.length === 0 ? (
                    <Card>
                        <CardContent className="p-8 text-center">
                            <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-slate-900 mb-2">No waitlist entries</h3>
                            <p className="text-slate-500">
                                {filterStatus === 'all' ? 'No entries found' : `No ${filterStatus} entries found`}
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    filteredEntries.map((entry) => {
                        const lessonType = lessonTypes.find(lt => lt.key === entry.lesson_type_key);
                        const instructor = instructors.find(i => i.id === entry.instructor_preference);
                        const isExpired = isHoldExpired(entry);

                        return (
                            <Card key={entry.id} className="hover:shadow-md transition-shadow">
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            {/* Header */}
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <User className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-slate-900">
                                                        {entry.contact_name}
                                                    </h4>
                                                    <div className="flex items-center gap-2">
                                                        <Badge className={getStatusColor(entry.status)}>
                                                            {entry.status}
                                                        </Badge>
                                                        {isExpired && (
                                                            <Badge variant="destructive" className="text-xs">
                                                                Hold Expired
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Details Grid */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex items-center gap-2 text-slate-600">
                                                        <Clock className="w-4 h-4" />
                                                        <span>
                                                            {format(new Date(entry.requested_date), 'MMM d, yyyy')} at {entry.requested_time}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-slate-600">
                                                        <Badge variant="secondary">{lessonType?.name || entry.lesson_type_key}</Badge>
                                                    </div>
                                                    {entry.pickup_location && (
                                                        <div className="flex items-center gap-2 text-slate-600">
                                                            <MapPin className="w-4 h-4" />
                                                            <span className="truncate">{entry.pickup_location}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="space-y-2 text-sm">
                                                    <div className="flex items-center gap-2 text-slate-600">
                                                        <Mail className="w-4 h-4" />
                                                        <span>{entry.contact_email}</span>
                                                    </div>
                                                    {entry.contact_phone && (
                                                        <div className="flex items-center gap-2 text-slate-600">
                                                            <Phone className="w-4 h-4" />
                                                            <span>{entry.contact_phone}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex items-center gap-2 text-slate-600">
                                                        <User className="w-4 h-4" />
                                                        <span>
                                                            {instructor?.name || 'Any Instructor'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Hold Info */}
                                            {entry.status === 'notified' && entry.hold_expires_at && (
                                                <div className={`p-3 rounded-lg text-sm ${
                                                    isExpired ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
                                                }`}>
                                                    <p>
                                                        Hold expires: {format(new Date(entry.hold_expires_at), 'MMM d, h:mm a')}
                                                        {isExpired && ' (EXPIRED)'}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Notes */}
                                            {entry.notes && (
                                                <div className="mt-3 p-3 bg-slate-50 rounded-lg text-sm text-slate-700">
                                                    <strong>Notes:</strong> {entry.notes}
                                                </div>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-col gap-2 ml-4">
                                            {entry.status === 'pending' && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handlePriorityChange(entry.id, 'up')}
                                                        title="Move up in priority"
                                                    >
                                                        <ArrowUp className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handlePriorityChange(entry.id, 'down')}
                                                        title="Move down in priority"
                                                    >
                                                        <ArrowDown className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleManualNotify(entry)}
                                                        title="Send notification now"
                                                    >
                                                        <Send className="w-4 h-4" />
                                                    </Button>
                                                </>
                                            )}
                                            
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => setSelectedEntry(entry)}
                                                    >
                                                        Note
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent>
                                                    <DialogHeader>
                                                        <DialogTitle>Add Note</DialogTitle>
                                                    </DialogHeader>
                                                    <form
                                                        onSubmit={(e) => {
                                                            e.preventDefault();
                                                            const formData = new FormData(e.target);
                                                            const note = formData.get('note');
                                                            handleAddNote(entry.id, note);
                                                        }}
                                                        className="space-y-4"
                                                    >
                                                        <Textarea
                                                            name="note"
                                                            placeholder="Add a note about this waitlist entry..."
                                                            defaultValue={entry.notes || ''}
                                                            rows={3}
                                                        />
                                                        <div className="flex justify-end gap-2">
                                                            <Button type="button" variant="outline">
                                                                Cancel
                                                            </Button>
                                                            <Button type="submit">
                                                                Save Note
                                                            </Button>
                                                        </div>
                                                    </form>
                                                </DialogContent>
                                            </Dialog>
                                            
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleRemove(entry.id)}
                                                title="Remove from waitlist"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })
                )}
            </div>
        </div>
    );
}