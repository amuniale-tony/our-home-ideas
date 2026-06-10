import { useState } from 'react';
import { useAuthor } from '@/hooks/useAuthor';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function AuthorPrompt() {
  const { author, setAuthor, isLoaded } = useAuthor();
  const [name, setName] = useState('');

  // Don't render until we've checked local storage, or if we already have an author
  if (!isLoaded || author) return null;

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-[#FAFAF8] border-none shadow-xl [&>button]:hidden outline-none">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-gray-900 font-sans tracking-tight">Welcome to Our Home Ideas!</DialogTitle>
          <DialogDescription className="text-gray-600 text-base mt-2">
            What should we call you?
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 mt-4">
          <Input
            placeholder="Your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-14 text-lg rounded-xl bg-white border-gray-200 focus-visible:ring-[#6B8F71]"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && name.trim()) {
                setAuthor(name);
              }
            }}
            autoFocus
          />
          <Button
            onClick={() => name.trim() && setAuthor(name)}
            disabled={!name.trim()}
            className="h-14 text-lg rounded-xl w-full bg-[#6B8F71] hover:bg-[#5a7a60] text-white font-medium transition-colors"
          >
            Start Contributing
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
