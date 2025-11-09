"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Contact } from "@/types/contact";
import ContactList from "@/components/ContactList";
import ContactForm from "@/components/ContactForm";

const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-200 animate-pulse flex items-center justify-center">
      <p className="text-gray-500">Loading map...</p>
    </div>
  ),
});

export default function Home() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [clickedLocation, setClickedLocation] = useState<{ lat: number; lng: number } | undefined>();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Load contacts from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("phone-tracker-contacts");
    if (stored) {
      try {
        setContacts(JSON.parse(stored));
      } catch (error) {
        console.error("Error loading contacts:", error);
      }
    }
  }, []);

  // Save contacts to localStorage
  useEffect(() => {
    if (contacts.length > 0) {
      localStorage.setItem("phone-tracker-contacts", JSON.stringify(contacts));
    }
  }, [contacts]);

  const handleAddContact = (contactData: Omit<Contact, "id" | "createdAt">) => {
    const newContact: Contact = {
      ...contactData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setContacts([...contacts, newContact]);
    setShowForm(false);
    setClickedLocation(undefined);
    setSelectedContact(newContact);
  };

  const handleDeleteContact = (id: string) => {
    setContacts(contacts.filter((c) => c.id !== id));
    if (selectedContact?.id === id) {
      setSelectedContact(null);
    }
  };

  const handleMapClick = (lat: number, lng: number) => {
    setClickedLocation({ lat, lng });
    setShowForm(true);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg z-10">
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-blue-700 rounded-lg transition-colors"
              aria-label="Toggle sidebar"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold">📍 Phone Tracker</h1>
              <p className="text-sm text-blue-100">Lacak lokasi kontak Anda</p>
            </div>
          </div>
          <button
            onClick={() => {
              setClickedLocation(undefined);
              setShowForm(true);
            }}
            className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold shadow-md"
          >
            + Tambah Kontak
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 fixed lg:relative z-20 w-80 bg-white shadow-lg transition-transform duration-300 h-full`}
        >
          <ContactList
            contacts={contacts}
            onSelectContact={setSelectedContact}
            onDeleteContact={handleDeleteContact}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-10"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Map */}
        <main className="flex-1 relative">
          <Map
            contacts={contacts}
            onMapClick={handleMapClick}
            selectedContact={selectedContact}
          />
          
          {/* Info Box */}
          {selectedContact && (
            <div className="absolute top-4 right-4 bg-white rounded-lg shadow-xl p-4 max-w-sm z-10">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-gray-800">{selectedContact.name}</h3>
                <button
                  onClick={() => setSelectedContact(null)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
              <p className="text-gray-600 mb-1">📞 {selectedContact.phone}</p>
              {selectedContact.address && (
                <p className="text-sm text-gray-500 mb-2">📍 {selectedContact.address}</p>
              )}
              <p className="text-xs text-gray-400">
                Koordinat: {selectedContact.location.lat.toFixed(6)}, {selectedContact.location.lng.toFixed(6)}
              </p>
            </div>
          )}

          {/* Instructions */}
          {contacts.length === 0 && !showForm && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-white rounded-lg shadow-xl p-8 max-w-md text-center">
                <div className="text-6xl mb-4">📍</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Selamat Datang!</h2>
                <p className="text-gray-600 mb-4">
                  Mulai tambahkan kontak untuk melacak lokasi mereka di peta
                </p>
                <div className="text-sm text-gray-500 space-y-2">
                  <p>💡 Klik tombol "Tambah Kontak" di atas</p>
                  <p>💡 Atau klik di peta untuk memilih lokasi</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Contact Form Modal */}
      {showForm && (
        <ContactForm
          onSubmit={handleAddContact}
          onCancel={() => {
            setShowForm(false);
            setClickedLocation(undefined);
          }}
          initialLocation={clickedLocation}
        />
      )}
    </div>
  );
}
