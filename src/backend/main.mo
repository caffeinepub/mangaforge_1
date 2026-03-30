import Map "mo:core/Map";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Order "mo:core/Order";
import List "mo:core/List";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";

actor {
  type MangaCreation = {
    promptText : Text;
    panelCount : Nat;
    timestamp : Int;
  };

  module MangaCreation {
    public func compare(m1 : MangaCreation, m2 : MangaCreation) : Order.Order {
      Int.compare(m1.timestamp, m2.timestamp);
    };
  };

  let mangaCreations = Map.empty<Text, MangaCreation>();

  public shared ({ caller }) func saveMangaCreation(id : Text, promptText : Text, panelCount : Nat) : async () {
    let creation : MangaCreation = {
      promptText;
      panelCount;
      timestamp = Time.now();
    };
    mangaCreations.add(id, creation);
  };

  public shared ({ caller }) func deleteMangaCreation(id : Text) : async () {
    if (not mangaCreations.containsKey(id)) {
      Runtime.trap("Manga creation does not exist");
    };
    mangaCreations.remove(id);
  };

  public query ({ caller }) func getRecentMangaCreations() : async [MangaCreation] {
    mangaCreations.values().toArray().sort().reverse().sliceToArray(0, 20);
  };
};
