"use client";

import { Contact } from "@/types/contact";

interface ContactListProps {
  contacts: Contact[];
  onSelectContact: (contact: Contact) => void;
  onDeleteContact: (id: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function ContactList({
  contacts,
  onSelectContact,
  onDeleteContact,
  searchQuery,
  onSearchChange,
}: ContactListProps) {
  const filteredContacts = contacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.phone.includes(searchQuery)
  );

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari nama atau nomor..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredContacts.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {searchQuery ? "Tidak ada kontak yang cocok" : "Belum ada kontak tersimpan"}
          </div>
        ) : (
          <div className="divide-y">
            {filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className="p-4 hover:bg-gray-50 cursor-pointer transition-colors group"
                onClick={() => onSelectContact(contact)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 group-hover:text-blue-600">
                      {contact.name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">{contact.phone}</p>
                    {contact.address && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{contact.address}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      📍 {contact.location.lat.toFixed(4)}, {contact.location.lng.toFixed(4)}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Hapus kontak ${contact.name}?`)) {
                        onDeleteContact(contact.id);
                      }
                    }}
                    className="ml-2 text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Hapus kontak"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t bg-gray-50">
        <div className="text-sm text-gray-600">
          Total: {filteredContacts.length} kontak
          {searchQuery && ` (dari ${contacts.length})`}
        </div>
      </div>
    </div>
  );
}
