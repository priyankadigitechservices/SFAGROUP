const railways = {
  "Northern Railway (NR)": {
    Delhi: [
      "NDLS",
      "DLI",
      "SSB",
      "DEE",
      "ANVT",
      "GZB",
      "JIND",
      "MTC",
      "NZM",
      "PNP",
      "ROK",
      "GHH",
      "KRJN",
      "PWL",
    ],
    Firozpur: ["FZR", "LDH", "JUC", "PTK"],
    "Lucknow NR": ["LKO", "MBN", "BSB", "SLN", "RBL"],
    Moradabad: ["MB", "BE", "KGM", "RMR", "SRE"],
    Ambala: ["UMB", "CDG", "JHL", "KUN"],
  },
  "Eastern Railway (ER)": {
    Howrah: ["HWH", "BWN", "KWAE", "BDC"],
    Sealdah: ["SDAH", "DAK", "NH", "BBDB", "MJT"],
    Asansol: ["ASN", "DGR", "SNT", "UDL", "PAN"],
    Malda: ["MLDT", "BGP", "KIR", "TPH", "SBG"],
  },
  "Western Railway (WR)": {
    Mumbai: ["BCT", "BVI", "VR", "PL", "BSR"],
    Ratlam: ["RTM", "DHD", "NAD", "MHD", "UJN"],
    Ahmedabad: ["ADI", "ANND", "GIMB", "BH", "GDA"],
    Rajkot: ["RJT", "HAPA", "PBR", "JAM"],
    Bhavnagar: ["BVC", "WKR", "DWO", "SIOB", "BOT"],
  },
  "Central Railway (CR)": {
    "Mumbai CR": ["CSTM", "LTT", "TNA", "KYN", "DR"],
    Bhusawal: ["BSL", "JAL", "MMNR", "CHL", "CSN"],
    Solapur: ["SUR", "KWG", "DD", "BJP", "AMI"],
    "Nagpur CR": ["NGP", "WSA", "BRD", "SEG", "HGT"],
    Pune: ["PUNE", "LNL", "KOP", "STR", "KWD"],
  },
  "Southern Railway (SR)": {
    Chennai: ["MAS", "MS", "TBM", "PER", "BBQ"],
    Salem: ["SA", "ED", "CBE", "SAW"],
    Palakkad: ["PGT", "SRR", "OTP", "MAQ", "CLT"],
    Trivandrum: ["TVC", "QLN", "KCVL", "ERS", "KTYM"],
    Madurai: ["MDU", "TEN", "TPJ", "DG", "VPT"],
  },
};

const designations = [
  "Chief Loco Inspector (CLI)",
  "Loco Inspector (LI)",
  "Loco Pilot (Mail/Express)",
  "Loco Pilot (Passenger)",
  "Loco Pilot (Goods)",
  "Shunting Loco Pilot",
  "Assistant Loco Pilot (ALP)",
  "Train Manager (Guard)",
  "Goods Guard",
  "Passenger Guard",
  "Station Master (SM)",
  "Assistant Station Master (ASM)",
  "Traffic Apprentice",
  "Junior Engineer (JE)",
  "Senior Section Engineer (SSE)",
  "Track Maintainer",
  "Pointsman",
  "Technician Grade I",
  "Technician Grade II",
  "Technician Grade III",
  "Gangman",
  "Signal Maintainer",
  "Commercial Clerk",
  "Ticket Collector (TC)",
  "Enquiry Cum Reservation Clerk (ECRC)",
  "Office Superintendent",
  "Clerk",
  "Peon",
];
const mongoose = require("mongoose");
const { Zone } = require("./zoneSchema");
const { Division } = require("./divisionSchema");
const { Lobby } = require("./lobbySchema");

const createdById = "68aabc600e54be61365c3b3e"; // Division Admin user ID

// MongoDB connection URI
const MONGO_URI= "mongodb+srv://imsauravkrmishra:HV35EyLc9qTPeQwN@cluster0.e75spfx.mongodb.net/SFA?retryWrites=true&w=majority&appName=Cluster0"

async function seed() {
  for (const [zoneName, divisions] of Object.entries(railways)) {
    // Create Zone
    let zone = await Zone.findOne({ name: zoneName });
    if (!zone) {
      zone = new Zone({
        name: zoneName,
        isActive: true,
        createdBy: createdById,
      });
      await zone.save();
    }

    for (const [divisionName, lobbies] of Object.entries(divisions)) {
      // Create Division
      let division = await Division.findOne({ name: divisionName });
      if (!division) {
        division = new Division({
          name: divisionName,
          zone: zone._id,
          isActive: true,
          createdBy: createdById,
        });
        await division.save();
      }

      for (const lobbyName of lobbies) {
        // Create Lobby
        let lobby = await Lobby.findOne({
          name: lobbyName,
          division: division._id,
        });
        if (!lobby) {
          lobby = new Lobby({
            name: lobbyName,
            division: division._id,
            isActive: true,
            createdBy: createdById,
          });
          await lobby.save();
        }
      }
    }
  }

  console.log("Seeding complete");
  mongoose.connection.close();
}

// Connect to MongoDB first
mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("Connected to MongoDB");
    return seed();
  })
  .catch((err) => console.error("MongoDB connection error:", err));
